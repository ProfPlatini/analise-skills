// Browser integration checks using the installed Microsoft Edge and its CDP.
// No npm packages are required (Node 26 provides the WebSocket global).
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(HERE, '..');
const ROOT = path.resolve(PROJECT, '..');
const SITE = path.join(PROJECT, 'site');
const EVIDENCE = path.join(HERE, 'evidencias');
const EDGE = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += ch;
  }
  if (field.length || row.length) { row.push(field.replace(/\r$/, '')); rows.push(row); }
  const headers = rows.shift().map((header, index) => index === 0 ? header.replace(/^\uFEFF/, '') : header);
  return rows.filter((r) => r.length === headers.length).map((r) => Object.fromEntries(
    headers.map((key, i) => [key, ['quantidade', 'preco_unitario', 'valor_venda'].includes(key) ? Number(r[i]) : r[i]]),
  ));
}

function expectedView(rows) {
  const total = rows.reduce((sum, row) => sum + row.quantidade * row.preco_unitario, 0);
  const count = new Set(rows.map((row) => row.id_venda)).size;
  const aggregate = (dimension) => {
    const totals = new Map();
    for (const row of rows) totals.set(row[dimension], (totals.get(row[dimension]) || 0) + row.quantidade * row.preco_unitario);
    return [...totals.entries()].map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'pt-BR'));
  };
  const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const aggregateLabel = (dimension, label) => {
    const groups = aggregate(dimension);
    return groups.length
      ? `${label}: ${groups.map((group) => `${group.name}, ${currency.format(group.value)}`).join('; ')}`
      : null;
  };
  return {
    total: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total),
    count: new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(count),
    average: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(count ? total / count : 0),
    categoryChart: aggregateLabel('categoria', 'Valor vendido por categoria'),
    cityChart: aggregateLabel('cidade', 'Valor vendido por cidade'),
    categoryAmounts: aggregate('categoria').map((group) => currency.format(group.value)),
    cityAmounts: aggregate('cidade').map((group) => currency.format(group.value)),
    tableCount: `${new Intl.NumberFormat('pt-BR').format(rows.length)} ${rows.length === 1 ? 'venda' : 'vendas'}`,
    firstPage: rows.slice(0, 12).map((row) => [
      new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(`${row.data}T00:00:00Z`)),
      row.produto, row.categoria, new Intl.NumberFormat('pt-BR').format(row.quantidade),
      new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(row.quantidade * row.preco_unitario),
    ]),
  };
}

const csvText = await readFile(path.join(ROOT, 'papelaria_limpa.csv'), 'utf8');
const rows = parseCsv(csvText);
assert.equal(rows.length, 180, 'base de referência deve conter 180 linhas');
const requestLog = [];
const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
  const full = path.resolve(SITE, relative);
  if (!full.startsWith(`${path.resolve(SITE)}${path.sep}`) && full !== path.join(SITE, 'index.html')) {
    res.writeHead(403).end('Forbidden'); return;
  }
  try {
    const body = await readFile(full);
    const type = full.endsWith('.html') ? 'text/html; charset=utf-8'
      : full.endsWith('.js') ? 'text/javascript; charset=utf-8'
        : full.endsWith('.css') ? 'text/css; charset=utf-8'
          : full.endsWith('.json') ? 'application/json; charset=utf-8' : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(body);
    requestLog.push({ path: url.pathname, status: 200 });
  } catch {
    res.writeHead(404).end('Not found');
    requestLog.push({ path: url.pathname, status: 404 });
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}/`;
const profile = path.join(tmpdir(), `dashboard-edge-${process.pid}-${Date.now()}`);
const browser = spawn(EDGE, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-background-networking', '--no-sandbox', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, baseUrl,
], { stdio: 'ignore', windowsHide: true });

let ws;
let nextId = 0;
const pending = new Map();
const browserErrors = [];
const browserRequests = [];
const layoutFailures = [];

async function connectCdp() {
  const activePortFile = path.join(profile, 'DevToolsActivePort');
  let wsUrl;
  for (let i = 0; i < 200; i += 1) {
    if (browser.exitCode !== null) throw new Error(`Edge encerrou com código ${browser.exitCode}`);
    try {
      const lines = (await readFile(activePortFile, 'utf8')).trim().split(/\r?\n/);
      const targets = await (await fetch(`http://127.0.0.1:${lines[0]}/json/list`)).json();
      const page = targets.find((target) => target.type === 'page');
      if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch { /* Edge ainda está iniciando. */ }
    await delay(100);
  }
  if (!wsUrl) throw new Error('Edge não abriu a porta de depuração CDP em até 20 segundos.');
  ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result || {});
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails?.text || 'exceção JS');
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') browserErrors.push(message.params.entry.text);
    if (message.method === 'Network.responseReceived') {
      const response = message.params.response;
      browserRequests.push({ url: response.url, status: response.status });
    }
    if (message.method === 'Network.loadingFailed') browserErrors.push(`falha de rede: ${message.params.errorText}`);
  });
  return ws;
}

function command(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`timeout CDP: ${method}`)); }, 10000);
    pending.set(id, {
      resolve: (result) => { clearTimeout(timeout); resolve(result); },
      reject: (error) => { clearTimeout(timeout); reject(error); },
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const response = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text || 'Runtime.evaluate falhou');
  return response.result?.value;
}

async function setSelect(id, value) {
  const data = JSON.stringify(value);
  const status = await evaluate(`(() => { const el = document.getElementById(${JSON.stringify(id)}); if (!el) return 'missing'; el.value = ${data}; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true})); return el.value; })()`);
  assert.equal(status, value, `${id} deve aceitar a opção ${value}`);
}

async function clearFilters() {
  await evaluate(`document.getElementById('clear-filters').click()`);
  await delay(80);
}

async function currentView() {
  return evaluate(`(() => {
    const chartLabel = (id) => document.querySelector('#' + id + ' svg')?.getAttribute('aria-label') || null;
    const chartAmounts = (id) => [...document.querySelectorAll('#' + id + ' svg text')]
      .map(node => node.textContent.trim()).filter(text => text.startsWith('R$'));
    const rows = [...document.querySelectorAll('#sales-table-body tr')].map(tr => [...tr.cells].map(td => td.textContent.trim()));
    return {
      loadingHidden: document.getElementById('loading-message').hidden,
      errorHidden: document.getElementById('error-message').hidden,
      contentVisible: !document.getElementById('dashboard-content').hidden,
      total: document.getElementById('total-sales').textContent.trim(),
      count: document.getElementById('sales-count').textContent.trim(),
      average: document.getElementById('average-ticket').textContent.trim(),
      categoryChart: chartLabel('category-chart'),
      cityChart: chartLabel('city-chart'),
      categoryAmounts: chartAmounts('category-chart'),
      cityAmounts: chartAmounts('city-chart'),
      tableCount: document.getElementById('table-count').textContent.trim(),
      rows,
      emptyVisible: !document.getElementById('empty-message').hidden,
      emptyText: document.getElementById('empty-message').innerText,
      tableHidden: document.getElementById('table-scroll').hidden,
      paginationHidden: document.getElementById('pagination').hidden,
      page: document.getElementById('page-label').textContent.trim(),
      hasNan: /\\b(?:NaN|undefined)\\b/i.test(document.body.innerText),
      filterValues: [document.getElementById('category-filter').value, document.getElementById('product-filter').value],
    };
  })()`);
}

function checkView(actual, expected, label) {
  assert.equal(actual.loadingHidden, true, `${label}: carregamento terminou`);
  assert.equal(actual.errorHidden, true, `${label}: sem tela de erro`);
  assert.equal(actual.contentVisible, true, `${label}: painel visível`);
  assert.equal(actual.total, expected.total, `${label}: valor vendido`);
  assert.equal(actual.count, expected.count, `${label}: quantidade de vendas (atual=${actual.count}, esperado=${expected.count}, tabela=${actual.tableCount})`);
  assert.equal(actual.average, expected.average, `${label}: ticket médio`);
  assert.equal(actual.categoryChart, expected.categoryChart, `${label}: agregado do gráfico por categoria`);
  assert.equal(actual.cityChart, expected.cityChart, `${label}: agregado do gráfico por cidade`);
  assert.deepEqual(actual.categoryAmounts, expected.categoryAmounts, `${label}: valores visíveis do gráfico por categoria com centavos`);
  assert.deepEqual(actual.cityAmounts, expected.cityAmounts, `${label}: valores visíveis do gráfico por cidade com centavos`);
  assert.equal(actual.tableCount, expected.tableCount, `${label}: total da tabela`);
  assert.deepEqual(actual.rows, expected.firstPage, `${label}: primeiras linhas da tabela`);
  assert.equal(actual.emptyVisible, expected.firstPage.length === 0, `${label}: estado vazio`);
  assert.equal(actual.tableHidden, expected.firstPage.length === 0, `${label}: tabela oculta quando vazia`);
  assert.equal(actual.paginationHidden, expected.firstPage.length === 0, `${label}: paginação oculta quando vazia`);
  assert.equal(actual.hasNan, false, `${label}: sem NaN/undefined visível`);
}

try {
  await mkdir(EVIDENCE, { recursive: true });
  await connectCdp();
  await command('Runtime.enable');
  await command('Page.enable');
  await command('Log.enable');
  await command('Network.enable');
  await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await command('Page.navigate', { url: baseUrl });
  let ready = false;
  for (let i = 0; i < 100; i += 1) {
    await delay(100);
    ready = await evaluate("document.getElementById('dashboard-content') && !document.getElementById('dashboard-content').hidden");
    if (ready) break;
  }
  assert.equal(ready, true, 'site deve carregar por HTTP sem erro');
  await delay(120);
  const faviconResults = await evaluate(`Promise.all(['./favicon.svg','./favicon.ico'].map(async path => {
    const response = await fetch(path, {cache:'no-store'});
    return {path, status:response.status, contentType:response.headers.get('content-type')};
  }))`);
  assert.ok(faviconResults.every((result) => result.status === 200), `favicons devem responder HTTP 200: ${JSON.stringify(faviconResults)}`);

  let actual = await currentView();
  checkView(actual, expectedView(rows), 'inicial');
  const initialMetrics = { total: actual.total, count: actual.count, average: actual.average };
  const desktopLayout = await evaluate(`({width:innerWidth, scrollWidth:document.documentElement.scrollWidth,
    labels:[...document.querySelectorAll('#category-filter,#product-filter')].map(el=>({label:el.labels?.[0]?.textContent.trim(),tabIndex:el.tabIndex,font:getComputedStyle(el.labels?.[0]).fontSize}))})`);
  assert.equal(desktopLayout.width, 1440);
  assert.ok(desktopLayout.scrollWidth <= desktopLayout.width + 1, `sem rolagem horizontal no desktop: ${JSON.stringify(desktopLayout)}`);
  assert.deepEqual(desktopLayout.labels.map((el) => el.label), ['Categoria', 'Produto'], 'filtros devem ter rótulos associados');
  if (!desktopLayout.labels.every((el) => el.tabIndex >= 0 && parseFloat(el.font) >= 12)) {
    layoutFailures.push(`desktop: filtros/legibilidade ${JSON.stringify(desktopLayout.labels)}`);
  }
  const desktopShot = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await (await import('node:fs/promises')).writeFile(path.join(EVIDENCE, 'desktop.png'), Buffer.from(desktopShot.data, 'base64'));
  const desktopChartText = await evaluate(`(() => [...document.querySelectorAll('#category-chart svg text,#city-chart svg text')].map(el => {
    const transform = el.getScreenCTM();
    const scale = Math.hypot(transform.b, transform.d);
    return {text:el.textContent.trim(), computed:getComputedStyle(el).fontSize,
      effectiveFontPx:parseFloat(getComputedStyle(el).fontSize) * scale};
  }))()`);
  if (!desktopChartText.length || desktopChartText.some((item) => item.effectiveFontPx < 12)) {
    layoutFailures.push(`desktop: texto SVG abaixo de 12px ${JSON.stringify(desktopChartText)}`);
  }

  // First filter in isolation; compare every visible output with a fresh CSV calculation.
  const category = rows[0].categoria;
  let selected = rows.filter((row) => row.categoria === category);
  await setSelect('category-filter', category);
  checkView(await currentView(), expectedView(selected), 'filtro categoria isolado');

  // Category with half-real city totals guards against labels rounded to whole reais.
  await clearFilters();
  selected = rows.filter((row) => row.categoria === 'Papelaria');
  await setSelect('category-filter', 'Papelaria');
  actual = await currentView();
  checkView(actual, expectedView(selected), 'categoria Papelaria com centavos');
  const expectedCurrency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  assert.deepEqual(new Set(actual.cityAmounts), new Set([
    expectedCurrency.format(937), expectedCurrency.format(587.5), expectedCurrency.format(579.5),
  ]),
    'valores visíveis por cidade mantêm os centavos da categoria Papelaria');

  // Exercise keyboard navigation on the native select after clearing filters.
  await clearFilters();
  await evaluate("document.getElementById('category-filter').focus()");
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown' });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown' });
  await delay(100);
  const keyboardValue = await evaluate("document.getElementById('category-filter').value");
  assert.ok(keyboardValue, 'seta para baixo seleciona uma categoria no filtro focado');
  selected = rows.filter((row) => row.categoria === keyboardValue);
  checkView(await currentView(), expectedView(selected), 'seleção por teclado');

  // Second filter in isolation, after clicking the real clear button.
  await clearFilters();
  const product = rows.find((row) => row.produto)?.produto;
  selected = rows.filter((row) => row.produto === product);
  await setSelect('product-filter', product);
  checkView(await currentView(), expectedView(selected), 'filtro produto isolado');

  // Both filters together on a pair known to exist.
  await clearFilters();
  const pair = rows.find((row) => row.categoria && row.produto);
  selected = rows.filter((row) => row.categoria === pair.categoria && row.produto === pair.produto);
  await setSelect('category-filter', pair.categoria);
  await setSelect('product-filter', pair.produto);
  checkView(await currentView(), expectedView(selected), 'filtros combinados');

  // Select a category/product pair that does not occur in the CSV.
  await clearFilters();
  const categories = [...new Set(rows.map((row) => row.categoria))];
  const products = [...new Set(rows.map((row) => row.produto))];
  const impossible = categories.flatMap((cat) => products.map((prod) => ({ cat, prod })))
    .find(({ cat, prod }) => !rows.some((row) => row.categoria === cat && row.produto === prod));
  assert.ok(impossible, 'deve haver uma combinação vazia disponível para testar');
  await setSelect('category-filter', impossible.cat);
  await setSelect('product-filter', impossible.prod);
  actual = await currentView();
  checkView(actual, expectedView([]), 'seleção vazia');
  assert.match(actual.emptyText, /Nenhuma venda encontrada/i);

  await clearFilters();
  checkView(await currentView(), expectedView(rows), 'limpar filtros');
  assert.deepEqual((await currentView()).filterValues, ['', ''], 'botão remove ambas as seleções');
  assert.deepEqual(initialMetrics, (({ total, count, average }) => ({ total, count, average }))(await currentView()), 'limpar restaura os indicadores iniciais');

  // Small and large screens: page content fits the viewport and both controls remain visible.
  await command('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await delay(150);
  const mobileLayout = await evaluate(`({width:innerWidth, scrollWidth:document.documentElement.scrollWidth,
    controls:[...document.querySelectorAll('#category-filter,#product-filter,#clear-filters')].map(el=>({visible:!!(el.offsetWidth||el.offsetHeight),rect:el.getBoundingClientRect().toJSON()})),
    labels:[...document.querySelectorAll('#category-filter,#product-filter')].map(el=>getComputedStyle(el.labels?.[0]).fontSize)})`);
  assert.equal(mobileLayout.width, 390);
  assert.ok(mobileLayout.scrollWidth <= mobileLayout.width + 1, `sem rolagem horizontal no celular: ${JSON.stringify(mobileLayout)}`);
  assert.ok(mobileLayout.controls.every((el) => el.visible && el.rect.width > 0), 'dois filtros e botão de limpar visíveis no celular');
  if (!mobileLayout.labels.every((font) => parseFloat(font) >= 12)) {
    layoutFailures.push(`mobile: fontes dos rótulos ${JSON.stringify(mobileLayout.labels)}`);
  }
  const mobileShot = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await (await import('node:fs/promises')).writeFile(path.join(EVIDENCE, 'mobile.png'), Buffer.from(mobileShot.data, 'base64'));
  await evaluate("document.getElementById('category-chart').scrollIntoView({block:'start',behavior:'instant'})");
  await delay(120);
  const mobileChartsShot = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await (await import('node:fs/promises')).writeFile(path.join(EVIDENCE, 'mobile-graficos.png'), Buffer.from(mobileChartsShot.data, 'base64'));
  await evaluate('window.scrollTo(0, 0)');
  const mobileChartText = await evaluate(`(() => [...document.querySelectorAll('#category-chart svg text,#city-chart svg text')].map(el => {
    const transform = el.getScreenCTM();
    const scale = Math.hypot(transform.b, transform.d);
    return {text:el.textContent.trim(), computed:getComputedStyle(el).fontSize,
      effectiveFontPx:parseFloat(getComputedStyle(el).fontSize) * scale};
  }))()`);
  if (!mobileChartText.length || mobileChartText.some((item) => item.effectiveFontPx < 12)) {
    layoutFailures.push(`mobile: texto SVG abaixo de 12px ${JSON.stringify(mobileChartText)}`);
  }

  const expectedAssets = ['/','/estilos.css','/painel.js','/dados/vendas.json','/favicon.svg','/favicon.ico'];
  assert.deepEqual(requestLog.filter((item) => item.status >= 400), [], 'nenhum arquivo HTTP ausente');
  assert.ok(expectedAssets.every((asset) => requestLog.some((item) => item.path === asset && item.status === 200)), 'HTML, CSS, JavaScript e JSON carregaram por HTTP');
  assert.deepEqual(browserRequests.filter((item) => item.status >= 400), [], 'sem respostas HTTP de erro no navegador');
  assert.deepEqual(browserErrors, [], 'sem erros JavaScript ou falhas de rede no navegador');
  assert.deepEqual(layoutFailures, [], 'layout atende legibilidade e teclado em desktop e celular');
  console.log('APROVADO: HTTP, JavaScript, KPIs, gráficos, tabela, dois filtros, vazio, limpar, teclado, desktop e celular.');
  console.log(`Fontes efetivas dos textos SVG desktop (px): ${JSON.stringify(desktopChartText)}`);
  console.log(`Fontes efetivas dos textos SVG celular (px): ${JSON.stringify(mobileChartText)}`);
  console.log(`Evidências: ${path.relative(PROJECT, EVIDENCE)} (desktop.png, mobile.png)`);
} catch (error) {
  console.error(`REPROVADO: ${error.stack || error}`);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch { /* ignored */ }
  try { browser.kill(); } catch { /* ignored */ }
  await new Promise((resolve) => server.close(resolve));
  try { await rm(profile, { recursive: true, force: true }); } catch { /* temporary profile */ }
}
