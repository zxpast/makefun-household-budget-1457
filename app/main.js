// Titik masuk Dompet Keluarga: router hash, pemuatan state, dan semua
// interaksi (tambah/ubah/hapus transaksi, ubah anggaran, lunasi tagihan,
// tambah tabungan, filter, reset). Satu berkas ini yang dimuat index.html.

import { loadState, saveState, resetState, MONTH_LABEL } from './data.js';
import {
  renderDashboard, renderTransactions, renderBudget,
  renderBills, renderSavings, renderReport, renderNotFound,
} from './views.js';

const view = document.getElementById('view');
const monthBadge = document.getElementById('month-badge');
monthBadge.textContent = MONTH_LABEL;

let state = loadState();
let filter = { q: '', category: 'all', kind: 'all' };
let editingId = null;

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || '';
}

function render() {
  const route = currentRoute();
  let html;
  if (route === '') html = renderDashboard(state);
  else if (route === 'transaksi') {
    const editing = editingId ? state.transactions.find((t) => t.id === editingId) || null : null;
    html = renderTransactions(state, filter, editing);
  }
  else if (route === 'anggaran') html = renderBudget(state);
  else if (route === 'tagihan') html = renderBills(state);
  else if (route === 'tabungan') html = renderSavings(state);
  else if (route === 'laporan') html = renderReport(state);
  else html = renderNotFound();
  view.innerHTML = html;
  document.querySelectorAll('.main-nav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === route);
  });
  window.scrollTo(0, 0);
}

function rerender(keepFilters) {
  if (!keepFilters) filter = { q: '', category: 'all', kind: 'all' };
  render();
}

function showMessage(id, text, ok) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className = 'form-msg ' + (ok ? 'ok' : 'err');
}

function saveAndRender() {
  saveState(state);
  render();
}

// --- Transaksi: tambah / ubah / hapus ---------------------------------------

function submitTransaction(form) {
  const data = new FormData(form);
  const date = String(data.get('date') || '');
  const kind = data.get('kind') === 'in' ? 'in' : 'out';
  const category = String(data.get('category') || 'lainnya');
  const desc = String(data.get('desc') || '').trim();
  const amount = Math.round(Number(data.get('amount')));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !date.startsWith('2026-11')) {
    showMessage('tx-msg', 'Tanggal harus di dalam November 2026.', false);
    return;
  }
  if (!desc) {
    showMessage('tx-msg', 'Isi keterangan transaksinya.', false);
    return;
  }
  if (!Number.isFinite(amount) || amount < 1000) {
    showMessage('tx-msg', 'Jumlah minimal Rp1.000.', false);
    return;
  }
  const editing = form.dataset.editing;
  if (editing) {
    const tx = state.transactions.find((t) => t.id === editing);
    if (tx) Object.assign(tx, { date, kind, category, desc, amount });
    editingId = null;
    saveAndRender();
    showMessage('tx-msg', 'Transaksi berhasil diubah.', true);
  } else {
    state.transactions.push({
      id: 't' + String(state.nextTx++).padStart(2, '0'),
      date, kind, category, desc, amount,
    });
    saveAndRender();
    showMessage('tx-msg', 'Transaksi "' + desc + '" berhasil ditambah.', true);
  }
}

function deleteTransaction(id) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return;
  if (!window.confirm('Hapus transaksi "' + tx.desc + '" (' + tx.amount.toLocaleString('id-ID') + ')?')) return;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (editingId === id) editingId = null;
  saveAndRender();
}

// --- Anggaran, tagihan, tabungan --------------------------------------------

function saveBudget(id) {
  const input = document.querySelector('input[data-budget-for="' + id + '"]');
  if (!input) return;
  const value = Math.round(Number(input.value));
  if (!Number.isFinite(value) || value < 0) return;
  state.budgets[id] = value;
  saveAndRender();
}

function payBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill || bill.paid) return;
  bill.paid = true;
  bill.paidOn = '2026-11-26';
  saveAndRender();
}

function addSaving(form) {
  const goalId = form.dataset.goal;
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  const amount = Math.round(Number(new FormData(form).get('amount')));
  if (!Number.isFinite(amount) || amount < 10000) return;
  goal.saved += amount;
  saveAndRender();
}

// --- Delegasi klik & submit ---------------------------------------------------

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  const id = target.dataset.id;
  if (action === 'delete-tx') deleteTransaction(id);
  else if (action === 'edit-tx') {
    editingId = id;
    render();
    document.getElementById('tx-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    editingId = null;
    render();
  } else if (action === 'save-budget') saveBudget(id);
  else if (action === 'pay-bill') payBill(id);
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'tx-form') submitTransaction(form);
  else if (form.classList.contains('save-form')) addSaving(form);
});

// Filter daftar transaksi: ketik / pilih langsung menyaring tanpa muat ulang.
document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'flt-q') { filter.q = el.value; applyTxFilter(); }
  else if (el.id === 'flt-cat') { filter.category = el.value; applyTxFilter(); }
  else if (el.id === 'flt-kind') { filter.kind = el.value; applyTxFilter(); }
});

function applyTxFilter() {
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) || null : null;
  const scrollY = window.scrollY;
  view.innerHTML = renderTransactions(state, filter, editing);
  window.scrollTo(0, scrollY);
  const q = document.getElementById('flt-q');
  if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}

document.getElementById('reset-data').addEventListener('click', () => {
  if (!window.confirm('Kembalikan semua data ke contoh awal Keluarga Hartono? Perubahan Anda akan hilang.')) return;
  state = resetState();
  editingId = null;
  filter = { q: '', category: 'all', kind: 'all' };
  saveState(state);
  render();
});

window.addEventListener('hashchange', () => {
  editingId = null;
  render();
});

render();
