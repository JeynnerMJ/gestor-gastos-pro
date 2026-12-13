/**
 * Gestor de Finanzas y Metas
 * Lógica modular en JavaScript puro (ES6+)
 * Almacenamiento persistente en localStorage
 */

const STORAGE_KEY = 'gestor_finanzas_movements';

const CATEGORIES = [
  'Alimentación',
  'Transporte',
  'Servicios',
  'Ocio',
  'Inversión/Ahorro',
  'Otros'
];

const SAMPLE_TEMPLATES = [
  { desc: 'Salario Mensual', amount: 3200000, type: 'ingreso', category: 'Otros', day: 1 },
  { desc: 'Freelance Diseño Web', amount: 850000, type: 'ingreso', category: 'Inversión/Ahorro', day: 5 },
  { desc: 'Supermercado Semana 1', amount: 145000, type: 'gasto', category: 'Alimentación', day: 3 },
  { desc: 'Transporte Público', amount: 68000, type: 'gasto', category: 'Transporte', day: 7 },
  { desc: 'Factura de Internet', amount: 95000, type: 'gasto', category: 'Servicios', day: 10 }
];

const META_KEY = 'gestor_finanzas_meta_ahorro';
let metaMensual = 0;

// --- Estado ---
let movements = [];

// --- Referencias al DOM ---
const els = {
  form: document.getElementById('movementForm'),
  desc: document.getElementById('desc'),
  amount: document.getElementById('amount'),
  type: document.getElementById('type'),
  category: document.getElementById('category'),
  date: document.getElementById('date'),
  resetBtn: document.getElementById('resetForm'),
  totalBalance: document.getElementById('totalBalance'),
  monthIncome: document.getElementById('monthIncome'),
  monthExpense: document.getElementById('monthExpense'),
  movementsBody: document.getElementById('movementsBody'),
  emptyState: document.getElementById('emptyState'),
  filterCategory: document.getElementById('filterCategory'),
  filterType: document.getElementById('filterType'),
  searchText: document.getElementById('searchText'),
  exportCsv: document.getElementById('exportCsv'),
  exportJson: document.getElementById('exportJson'),
  importJson: document.getElementById('importJson'),
  importFile: document.getElementById('importFile'),
  chartCanvas: document.getElementById('expenseChart'),
  chartLegend: document.getElementById('chartLegend'),
  metaAhorro: document.getElementById('metaAhorro'),
  guardarMeta: document.getElementById('guardarMeta'),
  progressFill: document.getElementById('progressFill'),
  metaAhorrado: document.getElementById('metaAhorrado'),
  metaTotal: document.getElementById('metaTotal'),
  metaPorcentaje: document.getElementById('metaPorcentaje')
};

// --- Utilidades ---
const formatCOP = (value) => new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0
}).format(value);

const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const getMonthKey = (dateStr) => dateStr.slice(0, 7); // YYYY-MM

const currentMonth = () => new Date().toISOString().slice(0, 7);

const escapeHtml = (text) => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

// --- Persistencia (localStorage) ---
function loadMovements() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    console.error('Error al cargar movimientos:', e);
    return null;
  }
}

function saveMovements() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(movements));
  } catch (e) {
    console.error('Error al guardar movimientos:', e);
  }
}

function seedSampleData() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  movements = SAMPLE_TEMPLATES.map(t => ({
    id: generateId(),
    desc: t.desc,
    amount: t.amount,
    type: t.type,
    category: t.category,
    date: `${year}-${month}-${String(t.day).padStart(2, '0')}`
  }));
  saveMovements();
}

// --- Lógica principal ---
function addMovement(movement) {
  movements.push(movement);
  saveMovements();
  render();
}

function deleteMovement(id) {
  movements = movements.filter(m => m.id !== id);
  saveMovements();
  render();
}

// --- Filtrado ---
function getFiltered() {
  const cat = els.filterCategory.value;
  const type = els.filterType.value;
  const q = els.searchText.value.toLowerCase().trim();

  return movements.filter(m => {
    const matchCat = cat === '' || m.category === cat;
    const matchType = type === 'todos' || m.type === type;
    const matchQ = m.desc.toLowerCase().includes(q);
    return matchCat && matchType && matchQ;
  });
}

// --- Estadísticas ---
function computeStats(list = movements) {
  const total = list.reduce((acc, m) => acc + (m.type === 'ingreso' ? m.amount : -m.amount), 0);
  const month = currentMonth();
  const income = list.filter(m => m.type === 'ingreso' && getMonthKey(m.date) === month)
    .reduce((acc, m) => acc + m.amount, 0);
  const expense = list.filter(m => m.type === 'gasto' && getMonthKey(m.date) === month)
    .reduce((acc, m) => acc + m.amount, 0);
  return { total, income, expense };
}

function renderStats() {
  const { total, income, expense } = computeStats();
  els.totalBalance.textContent = formatCOP(total);
  els.monthIncome.textContent = formatCOP(income);
  els.monthExpense.textContent = formatCOP(expense);
  els.totalBalance.className = 'card-value' + (total >= 0 ? ' text-positive' : ' text-negative');
}

// --- Render tabla ---
function renderTable() {
  const list = getFiltered();
  els.movementsBody.innerHTML = '';

  if (list.length === 0) {
    els.emptyState.hidden = false;
    return;
  }
  els.emptyState.hidden = true;

  list.forEach(m => {
    const tr = document.createElement('tr');
    const typeLabel = m.type === 'ingreso' ? 'Ingreso' : 'Gasto';
    const sign = m.type === 'ingreso' ? '+' : '-';
    tr.innerHTML = `
      <td>${m.date}</td>
      <td>${escapeHtml(m.desc)}</td>
      <td>${escapeHtml(m.category)}</td>
      <td><span class="type-${m.type}">${typeLabel}</span></td>
      <td>${sign} ${formatCOP(m.amount)}</td>
      <td><button class="btn-delete" data-id="${m.id}" aria-label="Eliminar ${escapeHtml(m.desc)}">Eliminar</button></td>
    `;
    els.movementsBody.appendChild(tr);
  });

  els.movementsBody.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteMovement(btn.dataset.id));
  });
}

// --- Gráfico de anillo con <canvas> ---
const CHART_COLORS = {
  'Alimentación': '#f59e0b',
  'Transporte': '#3b82f6',
  'Servicios': '#a855f7',
  'Ocio': '#ec4899',
  'Inversión/Ahorro': '#10b981',
  'Otros': '#64748b'
};

function drawChart() {
  const ctx = els.chartCanvas.getContext('2d');
  const canvas = els.chartCanvas;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 30;

  // Gastos por categoría (todo el tiempo)
  const expenseByCategory = {};
  movements.filter(m => m.type === 'gasto').forEach(m => {
    expenseByCategory[m.category] = (expenseByCategory[m.category] || 0) + m.amount;
  });

  const entries = Object.entries(expenseByCategory).filter(([, v]) => v > 0);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);

  ctx.clearRect(0, 0, width, height);

  if (total === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = '14px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Sin gastos registrados', centerX, centerY);
    renderLegend({});
    return;
  }

  let startAngle = -Math.PI / 2;
  entries.forEach(([cat, val]) => {
    const sliceAngle = (val / total) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
    ctx.closePath();
    ctx.fillStyle = CHART_COLORS[cat] || '#94a3b8';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.stroke();
    startAngle += sliceAngle;
  });

  // Hueco central (estilo donut)
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.5, 0, 2 * Math.PI);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  // Texto central
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Gastos', centerX, centerY - 8);
  ctx.font = '14px system-ui';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(formatCOP(total), centerX, centerY + 12);

  renderLegend(entries);
}

function renderLegend(entries) {
  els.chartLegend.innerHTML = '';
  if (!entries || entries.length === 0) {
    els.chartLegend.innerHTML = '<p style="color:#64748b; font-size:0.85rem;">Sin datos de gastos</p>';
    return;
  }
  const totalExpense = movements.filter(m => m.type === 'gasto')
    .reduce((s, m) => s + m.amount, 0);
  entries.forEach(([cat, val]) => {
    const item = document.createElement('div');
    item.className = 'legend-item';
    const color = CHART_COLORS[cat] || '#94a3b8';
    const percent = totalExpense > 0 ? ((val / totalExpense) * 100).toFixed(1) : 0;
    item.innerHTML = `<div class="legend-color" style="background:${color}"></div>
      <span>${escapeHtml(cat)}</span>
      <span style="color:#64748b;">${percent}%</span>`;
    els.chartLegend.appendChild(item);
  });
}

// --- Meta de ahorro ---
function loadMeta() {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return 0;
    const v = parseFloat(raw);
    return isNaN(v) ? 0 : v;
  } catch { return 0; }
}

function saveMeta() {
  try { localStorage.setItem(META_KEY, String(metaMensual)); } catch {}
}

function getAhorroMes() {
  const month = currentMonth();
  return movements.filter(m => m.category === 'Inversión/Ahorro' && getMonthKey(m.date) === month)
    .reduce((acc, m) => acc + m.amount, 0);
}

function renderAhorro() {
  const ahorrado = getAhorroMes();
  const pct = metaMensual > 0 ? Math.min((ahorrado / metaMensual) * 100, 100) : 0;
  if (els.progressFill) {
    els.progressFill.style.width = `${pct}%`;
    els.progressFill.style.background = metaMensual > 0 && ahorrado >= metaMensual ? '#22c55e' : 'var(--accent)';
  }
  if (els.metaAhorrado) els.metaAhorrado.textContent = formatCOP(ahorrado);
  if (els.metaTotal) els.metaTotal.textContent = formatCOP(metaMensual);
  if (els.metaPorcentaje) els.metaPorcentaje.textContent = `${pct.toFixed(0)}%`;
}

// --- Exportar / Importar ---
function exportCSV() {
  if (movements.length === 0) {
    alert('No hay datos para exportar.');
    return;
  }
  const headers = ['Fecha', 'Descripción', 'Categoría', 'Tipo', 'Monto (COP)'];
  const rows = movements.map(m => [
    m.date,
    `"${escapeHtml(m.desc)}"`,
    m.category,
    m.type === 'ingreso' ? 'Ingreso' : 'Gasto',
    m.amount
  ]);
  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  downloadFile(csvContent, 'movimientos_finanzas.csv', 'text/csv');
}

function exportJSON() {
  const data = {
    exportedAt: new Date().toISOString(),
    movements,
    metaMensual
  };
  downloadFile(JSON.stringify(data, null, 2), 'backup_finanzas.json', 'application/json');
}

function importJSON(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      const imported = parsed && Array.isArray(parsed.movements) ? parsed.movements
        : Array.isArray(parsed) ? parsed : [];
      if (imported.length === 0) throw new Error('Sin movimientos');
      movements = imported.map((m, i) => ({ ...m, id: m.id || `imp_${i}_${Date.now()}` }));
      metaMensual = parsed.metaMensual ?? 0;
      saveMovements();
      saveMeta();
      render();
      alert(`Se importaron ${movements.length} movimientos.`);
    } catch (err) {
      alert('Archivo JSON inválido o sin movimientos.');
    }
  };
  reader.readAsText(file);
}

function downloadFile(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// --- Formulario ---
function setToday() {
  els.date.value = new Date().toISOString().slice(0, 10);
}

function resetForm() {
  els.form.reset();
  setToday();
  els.desc.focus();
}

// --- Render general ---
function render() {
  renderStats();
  renderTable();
  drawChart();
  renderAhorro();
}

// --- Event listeners ---
function initListeners() {
  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const movement = {
      id: generateId(),
      desc: els.desc.value.trim(),
      amount: parseFloat(els.amount.value),
      type: els.type.value,
      category: els.category.value,
      date: els.date.value
    };
    if (!movement.desc || isNaN(movement.amount) || movement.amount <= 0) {
      alert('Por favor completa la descripción y un monto válido.');
      return;
    }
    addMovement(movement);
    els.form.reset();
    setToday();
    els.desc.focus();
  });

  els.resetBtn.addEventListener('click', resetForm);

  [els.filterCategory, els.filterType, els.searchText].forEach(el => {
    el.addEventListener('input', renderTable);
  });

  els.exportCsv.addEventListener('click', exportCSV);
  els.exportJson.addEventListener('click', exportJSON);
  els.importJson.addEventListener('click', () => els.importFile.click());
  els.importFile.addEventListener('change', (e) => {
    if (e.target.files[0]) importJSON(e.target.files[0]);
    e.target.value = '';
  });

  els.guardarMeta.addEventListener('click', () => {
    const val = parseFloat(els.metaAhorro.value);
    if (isNaN(val) || val < 0) {
      alert('Ingresa una meta válida en COP.');
      return;
    }
    metaMensual = val;
    saveMeta();
    renderAhorro();
    els.metaAhorro.value = '';
  });
}

// --- Inicialización ---
function init() {
  const stored = loadMovements();
  if (stored === null) {
    seedSampleData();
  } else {
    movements = stored;
  }
  metaMensual = loadMeta();
  setToday();
  initListeners();
  render();
}

document.addEventListener('DOMContentLoaded', init);
