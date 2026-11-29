// Kakeibo — the household budget book. A hash-routed ledger that runs entirely
// from these files: state lives in localStorage, seeded from data.js on first run.
import {
  CATEGORIES, INCOME_CATEGORIES, SEED_BUDGETS, SEED_TRANSACTIONS,
  HISTORY, SEED_GOALS, SEED_BILLS,
} from './data.js';

const STORE_KEY = 'kakeibo-v1';
const yen = (n) => '¥' + Math.round(n).toLocaleString('en-US');
const MONTHS = ['2026-10', '2026-11'];
const MONTH_NAMES = { '2026-10': 'October 2026', '2026-11': 'November 2026' };

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* first run or blocked storage: fall through to the seed */ }
  return {
    transactions: structuredClone(SEED_TRANSACTIONS),
    budgets: { ...SEED_BUDGETS },
    goals: structuredClone(SEED_GOALS),
    bills: structuredClone(SEED_BILLS),
  };
}
let state = loadState();
let month = '2026-11';
let editingId = null;

function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* storage full/blocked: keep running in memory */ }
}
const catOf = (id) => [...CATEGORIES, ...INCOME_CATEGORIES].find((c) => c.id === id) ?? CATEGORIES.at(-1);
const txOfMonth = (m) => state.transactions.filter((t) => t.m === m);
const sum = (list) => list.reduce((a, t) => a + t.amount, 0);
const incomeOf = (m) => sum(txOfMonth(m).filter((t) => t.t === 'in'));
const spentOf = (m) => sum(txOfMonth(m).filter((t) => t.t === 'out'));
const spentByCat = (m) => {
  const out = {};
  for (const t of txOfMonth(m)) if (t.t === 'out') out[t.cat] = (out[t.cat] ?? 0) + t.amount;
  return out;
};

// ---------- charts (canvas, no libraries) ----------
function donut(canvas, entries) {
  const dpr = window.devicePixelRatio || 1;
  const size = 210;
  canvas.width = size * dpr; canvas.height = size * dpr;
  canvas.style.width = size + 'px'; canvas.style.height = size + 'px';
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  const total = entries.reduce((a, e) => a + e.value, 0) || 1;
  let angle = -Math.PI / 2;
  const cx = size / 2, cy = size / 2, r = 88, inner = 56;
  for (const e of entries) {
    const sweep = (e.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = e.color; ctx.fill();
    angle += sweep;
  }
  ctx.fillStyle = '#2c2620'; ctx.textAlign = 'center';
  ctx.font = '700 15px sans-serif'; ctx.fillText('Spent', cx, cy - 6);
  ctx.font = '800 17px sans-serif'; ctx.fillText(yen(total), cx, cy + 16);
}

function bars(canvas, history, currentMonth) {
  const dpr = window.devicePixelRatio || 1;
  const W = 470, H = 210;
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.style.width = '100%'; canvas.style.maxWidth = W + 'px'; canvas.style.height = 'auto';
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  const max = Math.max(...history.map((h) => h.income)) * 1.12;
  const base = H - 26, top = 12, bw = 22, gap = (W - 30) / history.length;
  ctx.strokeStyle = '#e6dcc8'; ctx.beginPath(); ctx.moveTo(8, base); ctx.lineTo(W - 6, base); ctx.stroke();
  history.forEach((h, i) => {
    const x = 18 + i * gap;
    const ih = ((base - top) * h.income) / max, sh = ((base - top) * h.spent) / max;
    ctx.fillStyle = h.m === currentMonth ? '#c8502e' : '#d9c9a8';
    ctx.fillRect(x, base - sh, bw, sh);
    ctx.fillStyle = '#3f7d4e';
    ctx.fillRect(x + bw + 5, base - ih, bw, ih);
    ctx.fillStyle = '#6f6455'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(h.label, x + bw, H - 8);
  });
  ctx.fillStyle = '#3f7d4e'; ctx.textAlign = 'left'; ctx.font = '12px sans-serif';
  ctx.fillText('■ income', W - 128, 14);
  ctx.fillStyle = '#c8502e'; ctx.fillText('■ spent', W - 62, 14);
}

// ---------- shared fragments ----------
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function txRow(t, clickable = true) {
  const c = catOf(t.cat);
  const sign = t.t === 'in' ? '+' : '−';
  const cls = t.t === 'in' ? 'pos' : 'neg';
  return `<tr class="${clickable ? 'clickable' : ''}" data-edit="${t.id}">
    <td class="hide-s">${t.m.slice(0, 4)}/${t.m.slice(5)}/${String(t.d).padStart(2, '0')}</td>
    <td><span class="cat-chip"><i class="cat-dot" style="background:${c.color}"></i>${c.icon} ${c.name}</span></td>
    <td>${esc(t.note)}</td>
    <td class="num ${cls}">${sign}${yen(t.amount)}</td></tr>`;
}
function budgetStatus(spent, budget) {
  if (budget <= 0) return '<span class="pill ok">no cap set</span>';
  const r = spent / budget;
  if (r > 1) return '<span class="pill over">over budget</span>';
  if (r >= 0.85) return '<span class="pill warn">close to cap</span>';
  return '<span class="pill ok">on track</span>';
}

// ---------- views ----------
function viewDashboard(el) {
  const inc = incomeOf(month), out = spentOf(month), bal = inc - out;
  const rate = inc > 0 ? Math.round((bal / inc) * 100) : 0;
  const byCat = spentByCat(month);
  const over = CATEGORIES.filter((c) => (byCat[c.id] ?? 0) > (state.budgets[c.id] ?? 0) && (state.budgets[c.id] ?? 0) > 0);
  const recent = [...txOfMonth(month)].sort((a, b) => b.d - a.d).slice(0, 6);
  const entries = CATEGORIES.map((c) => ({ name: c.name, value: byCat[c.id] ?? 0, color: c.color })).filter((e) => e.value > 0);
  el.innerHTML = `
  <div class="grid cols-4">
    <div class="card stat"><div class="label">Income — ${MONTH_NAMES[month]}</div><div class="value pos">${yen(inc)}</div><div class="sub">${txOfMonth(month).filter((t) => t.t === 'in').length} payments in</div></div>
    <div class="card stat"><div class="label">Spending</div><div class="value neg">${yen(out)}</div><div class="sub">${txOfMonth(month).filter((t) => t.t === 'out').length} entries out</div></div>
    <div class="card stat"><div class="label">Balance kept</div><div class="value">${yen(bal)}</div><div class="sub">of ${yen(inc)} earned</div></div>
    <div class="card stat"><div class="label">Savings rate</div><div class="value">${rate}%</div><div class="sub">the house rule: keep 20% or more</div></div>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <div class="card"><h3>Where the money went</h3><p class="hint">Spending by category, ${MONTH_NAMES[month]}.</p>
      <div class="chart-wrap"><canvas id="donut" class="chart" width="210" height="210"></canvas>
      <ul class="legend">${entries.map((e) => `<li><i class="cat-dot" style="background:${e.color}"></i>${e.name}<span class="amt">${yen(e.value)}</span></li>`).join('')}</ul></div></div>
    <div class="card"><h3>Six months of keeping house</h3><p class="hint">Income and spending, June–November 2026. November is the persimmon bar.</p>
      <canvas id="bars" class="chart" width="470" height="210"></canvas>
      <p class="hint" style="margin-top:10px">Spending dropped sharply in October after the August holiday peak; November crept back up on winter coats and the anniversary dinner.</p></div>
  </div>
  ${over.length ? `<div class="note-box" style="margin-top:16px">⚠ Over budget this month: ${over.map((c) => `<strong>${c.name}</strong> (${yen(byCat[c.id])} of ${yen(state.budgets[c.id])})`).join(', ')}. See <a href="#/budgets">Budgets</a> to adjust a cap or move money.</div>` : ''}
  <div class="card" style="margin-top:16px"><h3>Latest entries</h3>
    <table><thead><tr><th class="hide-s">Date</th><th>Category</th><th>Note</th><th class="num">Amount</th></tr></thead>
    <tbody>${recent.map((t) => txRow(t)).join('')}</tbody></table>
    <p style="margin:12px 0 0"><a href="#/transactions">See all transactions →</a></p></div>`;
  donut(document.getElementById('donut'), entries);
  bars(document.getElementById('bars'), HISTORY, month);
  wireRows(el);
}

function viewTransactions(el) {
  const list = [...txOfMonth(month)].sort((a, b) => b.d - a.d || a.id.localeCompare(b.id));
  const cats = [...CATEGORIES, ...INCOME_CATEGORIES];
  el.innerHTML = `
  <div class="card"><h2>Transactions — ${MONTH_NAMES[month]}</h2>
    <p class="hint">Every yen in and out. Click any row to edit or delete it; the Add entry button writes a new one.</p>
    <div class="toolbar">
      <select id="f-filter"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('')}</select>
      <input type="search" id="f-search" placeholder="Search notes…">
      <span class="spacer"></span>
      <span class="total" id="tx-total"></span>
    </div>
    <table><thead><tr><th class="hide-s">Date</th><th>Category</th><th>Note</th><th class="num">Amount</th></tr></thead>
    <tbody id="tx-body"></tbody></table>
    <p class="empty" id="tx-empty" hidden>No entries match. Clear the filter, or add the entry with the button above.</p>
  </div>`;
  const body = el.querySelector('#tx-body'), total = el.querySelector('#tx-total'), empty = el.querySelector('#tx-empty');
  const render = () => {
    const f = el.querySelector('#f-filter').value, q = el.querySelector('#f-search').value.trim().toLowerCase();
    const shown = list.filter((t) => (!f || t.cat === f) && (!q || t.note.toLowerCase().includes(q)));
    body.innerHTML = shown.map((t) => txRow(t)).join('');
    empty.hidden = shown.length > 0;
    const net = shown.reduce((a, t) => a + (t.t === 'in' ? t.amount : -t.amount), 0);
    total.textContent = `${shown.length} entries · net ${net >= 0 ? '+' : '−'}${yen(Math.abs(net))}`;
    wireRows(el);
  };
  el.querySelector('#f-filter').addEventListener('change', render);
  el.querySelector('#f-search').addEventListener('input', render);
  render();
}

function viewBudgets(el) {
  const byCat = spentByCat(month);
  const rows = CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] ?? 0, spent = byCat[c.id] ?? 0;
    const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
    const color = spent > budget && budget > 0 ? '#b23a2e' : c.color;
    return `<div class="budget-row">
      <div><span class="cat-chip"><i class="cat-dot" style="background:${c.color}"></i>${c.icon} ${c.name}</span><br>${budgetStatus(spent, budget)}</div>
      <div class="bar"><i style="width:${pct}%;background:${color}"></i></div>
      <div class="figures"><strong>${yen(spent)}</strong> of <span class="budget-edit"><input type="number" min="0" step="500" value="${budget}" data-budget="${c.id}" aria-label="Monthly budget for ${c.name}"><button class="small-btn" data-save-budget="${c.id}">Set</button></span><br>${budget > 0 ? (spent <= budget ? `${yen(budget - spent)} left` : `${yen(spent - budget)} over`) : 'no cap'}</div>
    </div>`;
  }).join('');
  const totalBudget = CATEGORIES.reduce((a, c) => a + (state.budgets[c.id] ?? 0), 0);
  el.innerHTML = `<div class="card"><h2>Budgets — ${MONTH_NAMES[month]}</h2>
    <p class="hint">One cap per category, set at the start of the month. Caps total ${yen(totalBudget)} against income of ${yen(incomeOf(month))}. Change a figure and press Set — the bars and the dashboard alerts update at once.</p>
    ${rows}</div>`;
  el.querySelectorAll('[data-save-budget]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-save-budget');
    const input = el.querySelector(`[data-budget="${id}"]`);
    const v = Math.max(0, Math.floor(Number(input.value) || 0));
    state.budgets[id] = v; save(); viewBudgets(el);
  }));
}

function viewGoals(el) {
  el.innerHTML = `<div class="grid cols-2">${state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const monthsLeft = g.monthly > 0 ? Math.ceil((g.target - g.saved) / g.monthly) : '—';
    return `<div class="card"><div class="goal-head"><span class="icon">${g.icon}</span><h3 style="margin:0">${esc(g.name)}</h3></div>
      <div class="bar" style="margin-top:12px"><i style="width:${pct}%;background:var(--green)"></i></div>
      <div class="goal-meta"><span><strong>${yen(g.saved)}</strong> of ${yen(g.target)} (${pct}%)</span><span>${monthsLeft} months at ${yen(g.monthly)}/mo</span></div>
      <div class="budget-edit" style="margin-top:12px"><input type="number" min="1" step="1000" placeholder="Add savings ¥" data-goal-amt="${g.id}"><button class="small-btn" data-goal-add="${g.id}">Add savings</button></div>
    </div>`;
  }).join('')}</div>
  <div class="note-box" style="margin-top:16px">The house rule: on payday, move the goal money first, then live on what is left. November's balance kept is ${yen(incomeOf(month) - spentOf(month))} — enough to cover all three monthly goal amounts (${yen(state.goals.reduce((a, g) => a + g.monthly, 0))}) and still leave a cushion.</div>`;
  el.querySelectorAll('[data-goal-add]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-goal-add');
    const input = el.querySelector(`[data-goal-amt="${id}"]`);
    const v = Math.floor(Number(input.value) || 0);
    if (v <= 0) return;
    const g = state.goals.find((x) => x.id === id);
    g.saved = Math.min(g.target, g.saved + v); save(); viewGoals(el);
  }));
}

function viewBills(el) {
  const rows = [...state.bills].sort((a, b) => a.day - b.day).map((b) => {
    const c = catOf(b.cat);
    return `<div class="bill-row"><div class="due">${b.day}<br><small>${month.slice(5)}/2026</small></div>
      <div class="grow"><strong>${esc(b.name)}</strong><br><span class="cat-chip"><i class="cat-dot" style="background:${c.color}"></i>${c.name}</span></div>
      <strong>${yen(b.amount)}</strong>
      <span class="switch"><button data-bill="${b.id}" class="${b.paid ? 'paid' : ''}">${b.paid ? '✓ Paid' : 'Mark paid'}</button></span></div>`;
  }).join('');
  const total = sum(state.bills.map((b) => ({ amount: b.amount })));
  const paid = sum(state.bills.filter((b) => b.paid).map((b) => ({ amount: b.amount })));
  el.innerHTML = `<div class="card"><h2>Monthly bills — ${MONTH_NAMES[month]}</h2>
    <p class="hint">The fixed costs that leave the account every month, in due-date order. ${yen(paid)} of ${yen(total)} is marked paid; ${yen(total - paid)} is still to go out.</p>
    ${rows}</div>`;
  el.querySelectorAll('[data-bill]').forEach((btn) => btn.addEventListener('click', () => {
    const b = state.bills.find((x) => x.id === btn.getAttribute('data-bill'));
    b.paid = !b.paid; save(); viewBills(el);
  }));
}

function viewReport(el) {
  const inc = incomeOf(month), out = spentOf(month);
  const prev = month === '2026-11' ? '2026-10' : null;
  const byCat = spentByCat(month);
  const rows = CATEGORIES.map((c) => ({ c, v: byCat[c.id] ?? 0 })).filter((r) => r.v > 0).sort((a, b) => b.v - a.v);
  const top = [...txOfMonth(month)].filter((t) => t.t === 'out').sort((a, b) => b.amount - a.amount).slice(0, 5);
  el.innerHTML = `
  <div class="card"><h2>Report — ${MONTH_NAMES[month]}</h2>
    <p class="hint">The month on one page. Income ${yen(inc)}, spending ${yen(out)}, kept ${yen(inc - out)} (${inc > 0 ? Math.round(((inc - out) / inc) * 100) : 0}% saved)${prev ? `; last month kept ${yen(incomeOf(prev) - spentOf(prev))} of ${yen(incomeOf(prev))}` : ''}.</p>
    <table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share of spending</th><th class="num">Share of income</th><th>Against cap</th></tr></thead>
    <tbody>${rows.map(({ c, v }) => `<tr><td><span class="cat-chip"><i class="cat-dot" style="background:${c.color}"></i>${c.icon} ${c.name}</span></td><td class="num">${yen(v)}</td><td class="num">${Math.round((v / out) * 100)}%</td><td class="num">${Math.round((v / inc) * 100)}%</td><td>${budgetStatus(v, state.budgets[c.id] ?? 0)}</td></tr>`).join('')}</tbody></table></div>
  <div class="grid cols-2" style="margin-top:16px">
    <div class="card"><h3>Five largest expenses</h3>
      <table><tbody>${top.map((t) => txRow(t)).join('')}</tbody></table></div>
    <div class="card"><h3>Take the books with you</h3>
      <p class="hint">Download this month's ledger as a CSV file (opens in any spreadsheet), or print this report.</p>
      <p><button class="primary-btn" id="csv-btn">Download ${MONTH_NAMES[month]} CSV</button></p>
      <p><button class="ghost-btn" id="print-btn">Print this report</button></p>
      <p class="hint">The CSV is made on this device from the same figures on this page — nothing is uploaded.</p></div>
  </div>`;
  wireRows(el);
  el.querySelector('#csv-btn').addEventListener('click', () => {
    const lines = ['date,kind,category,note,amount_yen'];
    for (const t of [...txOfMonth(month)].sort((a, b) => a.d - b.d)) {
      lines.push(`${t.m}-${String(t.d).padStart(2, '0')},${t.t === 'in' ? 'income' : 'expense'},"${catOf(t.cat).name}","${t.note.replaceAll('"', '""')}",${t.amount}`);
    }
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = `kakeibo-${month}.csv`; a.click();
    URL.revokeObjectURL(url);
  });
  el.querySelector('#print-btn').addEventListener('click', () => window.print());
}

// ---------- entry form ----------
const backdrop = document.getElementById('modal-backdrop');
const form = document.getElementById('entry-form');
function fillCategories(kind) {
  const sel = document.getElementById('f-cat');
  const cats = kind === 'in' ? INCOME_CATEGORIES : CATEGORIES;
  sel.innerHTML = cats.map((c) => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
}
function openForm(tx = null) {
  editingId = tx?.id ?? null;
  document.getElementById('form-title').textContent = tx ? 'Edit entry' : 'Add an entry';
  document.getElementById('f-delete').hidden = !tx;
  const kind = tx?.t ?? 'out';
  form.querySelector(`input[name="kind"][value="${kind}"]`).checked = true;
  fillCategories(kind);
  if (tx) document.getElementById('f-cat').value = tx.cat;
  document.getElementById('f-date').value = tx ? `${tx.m}-${String(tx.d).padStart(2, '0')}` : `${month}-01`;
  document.getElementById('f-note').value = tx?.note ?? '';
  document.getElementById('f-amount').value = tx?.amount ?? '';
  backdrop.hidden = false;
}
function closeForm() { backdrop.hidden = true; editingId = null; }
form.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener('change', () => fillCategories(r.value)));
document.getElementById('add-entry').addEventListener('click', () => openForm());
document.getElementById('f-cancel').addEventListener('click', closeForm);
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeForm(); });
document.getElementById('f-delete').addEventListener('click', () => {
  state.transactions = state.transactions.filter((t) => t.id !== editingId);
  save(); closeForm(); render();
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const kind = form.querySelector('input[name="kind"]:checked').value;
  const date = document.getElementById('f-date').value;
  const amount = Math.floor(Number(document.getElementById('f-amount').value) || 0);
  const note = document.getElementById('f-note').value.trim();
  if (!date || amount <= 0 || !note) return;
  const [y, m, d] = date.split('-').map(Number);
  const txMonth = `${y}-${String(m).padStart(2, '0')}`;
  if (!MONTHS.includes(txMonth)) MONTHS.push(txMonth), MONTHS.sort(), MONTH_NAMES[txMonth] ??= date;
  const data = { t: kind, cat: document.getElementById('f-cat').value, note, amount, m: txMonth, d };
  if (editingId) Object.assign(state.transactions.find((t) => t.id === editingId), data);
  else state.transactions.push({ id: 'u' + Date.now().toString(36), ...data });
  month = txMonth; save(); closeForm(); render();
});
function wireRows(root) {
  root.querySelectorAll('[data-edit]').forEach((row) => row.addEventListener('click', () => {
    const tx = state.transactions.find((t) => t.id === row.getAttribute('data-edit'));
    if (tx) openForm(tx);
  }));
}

// ---------- month switch & router ----------
const monthLabel = document.getElementById('month-label');
function syncMonthUI() {
  monthLabel.textContent = MONTH_NAMES[month] ?? month;
  document.getElementById('month-prev').disabled = MONTHS.indexOf(month) <= 0;
  document.getElementById('month-next').disabled = MONTHS.indexOf(month) >= MONTHS.length - 1;
}
document.getElementById('month-prev').addEventListener('click', () => { month = MONTHS[MONTHS.indexOf(month) - 1]; render(); });
document.getElementById('month-next').addEventListener('click', () => { month = MONTHS[MONTHS.indexOf(month) + 1]; render(); });

const VIEWS = { '': viewDashboard, transactions: viewTransactions, budgets: viewBudgets, goals: viewGoals, bills: viewBills, report: viewReport };
function render() {
  const route = location.hash.replace(/^#\//, '').split('/')[0];
  document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  syncMonthUI();
  (VIEWS[route] ?? viewDashboard)(document.getElementById('view'));
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);
render();
