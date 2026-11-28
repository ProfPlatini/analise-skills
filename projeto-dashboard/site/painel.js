(() => {
  'use strict';

  const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const integer = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
  const dateFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });
  const pageSize = 12;
  const elements = {
    categoryFilter: document.getElementById('category-filter'),
    productFilter: document.getElementById('product-filter'),
    clear: document.getElementById('clear-filters'),
    loading: document.getElementById('loading-message'),
    error: document.getElementById('error-message'),
    content: document.getElementById('dashboard-content'),
    total: document.getElementById('total-sales'),
    count: document.getElementById('sales-count'),
    average: document.getElementById('average-ticket'),
    categoryChart: document.getElementById('category-chart'),
    cityChart: document.getElementById('city-chart'),
    tbody: document.getElementById('sales-table-body'),
    tableCount: document.getElementById('table-count'),
    tableScroll: document.getElementById('table-scroll'),
    empty: document.getElementById('empty-message'),
    pagination: document.getElementById('pagination'),
    pageLabel: document.getElementById('page-label'),
    previous: document.getElementById('previous-page'),
    next: document.getElementById('next-page'),
    filterStatus: document.getElementById('filter-status'),
  };
  let sales = [];
  let currentPage = 1;
  let lastChartWidth = 0;

  function sum(rows) {
    return rows.reduce((total, row) => total + Number(row.valor_venda || 0), 0);
  }

  function distinctSorted(rows, key) {
    return [...new Set(rows.map((row) => row[key]))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }

  function fillSelect(select, values, allLabel, selectedValue) {
    select.replaceChildren(new Option(allLabel, ''));
    values.forEach((value) => select.add(new Option(value, value)));
    if (selectedValue && values.includes(selectedValue)) select.value = selectedValue;
  }

  function selectedRows() {
    const category = elements.categoryFilter.value;
    const product = elements.productFilter.value;
    return sales.filter((row) => (!category || row.categoria === category)
      && (!product || row.produto === product));
  }

  function updateFilters(rows) {
    const selectedCategory = elements.categoryFilter.value;
    const selectedProduct = elements.productFilter.value;
    const parts = [];
    if (selectedCategory) parts.push(selectedCategory);
    if (selectedProduct) parts.push(selectedProduct);
    elements.filterStatus.textContent = parts.length
      ? `${integer.format(rows.length)} ${rows.length === 1 ? 'venda encontrada' : 'vendas encontradas'} · ${parts.join(' / ')}`
      : 'Exibindo todas as vendas.';
  }

  function updateKpis(rows) {
    const total = sum(rows);
    const count = new Set(rows.map((row) => row.id_venda)).size;
    elements.total.textContent = currency.format(total);
    elements.count.textContent = integer.format(count);
    elements.average.textContent = currency.format(count ? total / count : 0);
  }

  function aggregate(rows, dimension) {
    const totals = new Map();
    rows.forEach((row) => totals.set(row[dimension], (totals.get(row[dimension]) || 0) + Number(row.valor_venda || 0)));
    return [...totals.entries()].map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, 'pt-BR'));
  }

  function svgElement(tag, attributes = {}, textContent) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
    if (textContent !== undefined) node.textContent = textContent;
    return node;
  }

  function drawChart(host, rows, dimension, label) {
    const groups = aggregate(rows, dimension);
    host.replaceChildren();
    if (groups.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'chart-empty';
      empty.textContent = 'Sem dados para exibir com estes filtros.';
      host.append(empty);
      return;
    }

    // Match the SVG coordinate width to its rendered CSS-pixel width so text
    // stays readable on narrow cards instead of shrinking with a fixed viewBox.
    const width = Math.max(1, Math.floor(host.getBoundingClientRect().width));
    const rowHeight = 36;
    const height = Math.max(178, groups.length * rowHeight + 38);
    const left = Math.min(128, Math.max(100, Math.floor(width * 0.36)));
    const right = 104;
    const chartWidth = width - left - right;
    const max = Math.max(...groups.map((group) => group.value), 1);
    const svg = svgElement('svg', {
      viewBox: `0 0 ${width} ${height}`,
      role: 'img',
      'aria-label': `${label}: ${groups.map((group) => `${group.label}, ${currency.format(group.value)}`).join('; ')}`,
      preserveAspectRatio: 'xMinYMin meet',
    });
    const guide = svgElement('line', { x1: left, y1: 9, x2: left, y2: height - 17, stroke: '#e6eae3', 'stroke-width': 1 });
    svg.append(guide);
    groups.forEach((group, index) => {
      const y = 18 + index * rowHeight;
      const barWidth = Math.max((group.value / max) * chartWidth, 2);
      const categoryLabel = svgElement('text', {
        x: left - 9, y: y + 16, 'text-anchor': 'end', fill: '#66736a',
        'font-size': 12, 'font-family': 'Segoe UI, Arial, sans-serif',
      }, group.label.length > 18 ? `${group.label.slice(0, 16)}…` : group.label);
      const bar = svgElement('rect', {
        x: left, y, width: barWidth, height: 20, rx: 4,
        fill: index === 0 ? '#1c6449' : '#9abca4',
      });
      const value = svgElement('text', {
        x: Math.min(left + barWidth + 8, width - right + 2), y: y + 16,
        fill: '#45554a', 'font-size': 12, 'font-weight': 600,
        'font-family': 'Segoe UI, Arial, sans-serif',
      }, currency.format(group.value));
      svg.append(categoryLabel, bar, value);
      bar.append(svgElement('title', {}, `${group.label}: ${currency.format(group.value)}`));
    });
    host.append(svg);
  }

  function updateCharts(rows) {
    lastChartWidth = Math.floor(elements.categoryChart.getBoundingClientRect().width);
    drawChart(elements.categoryChart, rows, 'categoria', 'Valor vendido por categoria');
    drawChart(elements.cityChart, rows, 'cidade', 'Valor vendido por cidade');
  }

  function updateTable(rows) {
    const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
    currentPage = Math.min(currentPage, pageCount);
    const start = (currentPage - 1) * pageSize;
    const visibleRows = rows.slice(start, start + pageSize);
    elements.tbody.replaceChildren();
    visibleRows.forEach((row) => {
      const tr = document.createElement('tr');
      const date = new Date(`${row.data}T00:00:00Z`);
      const cells = [dateFormat.format(date), row.produto, row.categoria, integer.format(row.quantidade)];
      cells.forEach((value) => {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      });
      const amount = document.createElement('td');
      amount.className = 'numeric';
      amount.textContent = currency.format(Number(row.valor_venda || 0));
      tr.append(amount);
      elements.tbody.append(tr);
    });
    elements.tableCount.textContent = `${integer.format(rows.length)} ${rows.length === 1 ? 'venda' : 'vendas'}`;
    elements.pageLabel.textContent = `Página ${integer.format(currentPage)} de ${integer.format(pageCount)}`;
    elements.previous.disabled = currentPage <= 1 || rows.length === 0;
    elements.next.disabled = currentPage >= pageCount || rows.length === 0;
    const hasRows = rows.length > 0;
    elements.empty.hidden = hasRows;
    elements.tableScroll.hidden = !hasRows;
    elements.pagination.hidden = !hasRows;
  }

  function render(resetPage = false) {
    if (resetPage) currentPage = 1;
    const rows = selectedRows();
    updateFilters(rows);
    updateKpis(rows);
    updateCharts(rows);
    updateTable(rows);
  }

  async function init() {
    try {
      const response = await fetch('./dados/vendas.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      sales = await response.json();
      if (!Array.isArray(sales) || sales.length === 0) throw new Error('Arquivo sem registros');
      elements.loading.hidden = true;
      elements.content.hidden = false;
      fillSelect(elements.categoryFilter, distinctSorted(sales, 'categoria'), 'Todas as categorias');
      fillSelect(elements.productFilter, distinctSorted(sales, 'produto'), 'Todos os produtos');
      render();
    } catch (error) {
      console.error('Erro ao carregar o dashboard:', error);
      elements.loading.hidden = true;
      elements.error.hidden = false;
    }
  }

  elements.categoryFilter.addEventListener('change', () => render(true));
  elements.productFilter.addEventListener('change', () => render(true));
  elements.clear.addEventListener('click', () => {
    elements.categoryFilter.value = '';
    elements.productFilter.value = '';
    render(true);
    elements.categoryFilter.focus();
  });
  elements.previous.addEventListener('click', () => { currentPage -= 1; render(); });
  elements.next.addEventListener('click', () => { currentPage += 1; render(); });
  const chartResizeObserver = new ResizeObserver(() => {
    const width = Math.floor(elements.categoryChart.getBoundingClientRect().width);
    if (width > 0 && width !== lastChartWidth && sales.length) updateCharts(selectedRows());
  });
  chartResizeObserver.observe(elements.categoryChart);
  init();
})();
