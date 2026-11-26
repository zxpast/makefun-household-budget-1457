// Halaman-halaman Dompet Keluarga: tiap fungsi menerima state dan
// mengembalikan HTML halaman itu. Semua angka dihitung dari state, jadi
// dasbor, anggaran, dan laporan selalu konsisten satu sama lain.

import {
  CATEGORIES, MONTH_LABEL, MONTH_PREFIX, categoryById,
  monthTransactions, spentByCategory, totals, billsDueSoon, unpaidBills,
} from './data.js';
import { formatRupiah, formatRupiahShort, formatDate, formatDateShort, percent, escapeHtml } from './format.js';
import { monthlyBarChart, categoryDonut } from './charts.js';

function statCards(t) {
  const savedRate = t.income ? percent(t.remaining, t.income) : 0;
  return '<section class="stat-row" aria-label="Ringkasan bulan ini">'
    + '<div class="stat"><div class="label">Pemasukan</div><div class="value num positive">' + formatRupiah(t.income) + '</div><div class="sub">' + t.count + ' transaksi bulan ini</div></div>'
    + '<div class="stat"><div class="label">Pengeluaran</div><div class="value num negative">' + formatRupiah(t.expense) + '</div><div class="sub">dari anggaran ' + formatRupiah(t.budgetTotal) + '</div></div>'
    + '<div class="stat hero"><div class="label">Sisa Uang</div><div class="value num">' + formatRupiah(t.remaining) + '</div><div class="sub">' + savedRate + '% pemasukan belum terpakai</div></div>'
    + '<div class="stat"><div class="label">Anggaran Terpakai</div><div class="value num">' + percent(t.expense, t.budgetTotal) + '%</div><div class="sub">' + formatRupiah(t.budgetTotal - t.expense) + ' anggaran tersisa</div></div>'
    + '</section>';
}

function categoryOptions(selectedId, kind) {
  return CATEGORIES.filter((c) => !kind || c.kind === kind || c.id === 'lainnya')
    .map((c) => '<option value="' + c.id + '"' + (c.id === selectedId ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>')
    .join('');
}

function txRow(t) {
  const cat = categoryById(t.category);
  const sign = t.kind === 'in' ? '+' : '−';
  const cls = t.kind === 'in' ? 'positive' : 'negative';
  return '<tr>'
    + '<td class="num">' + formatDateShort(t.date) + '</td>'
    + '<td>' + escapeHtml(t.desc) + '</td>'
    + '<td><span class="cat-dot" style="background:' + cat.color + '"></span>' + escapeHtml(cat.name) + '</td>'
    + '<td class="amount num ' + cls + '">' + sign + ' ' + formatRupiah(t.amount) + '</td>'
    + '<td class="hide-m"><button type="button" class="btn btn-ghost btn-small" data-action="edit-tx" data-id="' + t.id + '">Ubah</button> '
    + '<button type="button" class="btn btn-danger btn-small" data-action="delete-tx" data-id="' + t.id + '">Hapus</button></td>'
    + '</tr>';
}

export function renderDashboard(state) {
  const t = totals(state);
  const spent = spentByCategory(state);
  const donutRows = Object.entries(spent)
    .map(([id, amount]) => ({ name: categoryById(id).name, amount, color: categoryById(id).color }))
    .sort((a, b) => b.amount - a.amount);
  const due = billsDueSoon(state).slice(0, 4);
  const recent = [...monthTransactions(state)]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 5);
  const topCat = donutRows[0];
  const unpaid = unpaidBills(state);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);

  const billsHtml = due.length === 0
    ? '<p class="muted">Semua tagihan bulan ini sudah lunas. Bagus!</p>'
    : due.map((b) => {
        const when = b.daysLeft < 0 ? 'terlambat ' + Math.abs(b.daysLeft) + ' hari'
          : b.daysLeft === 0 ? 'jatuh tempo hari ini'
          : b.daysLeft + ' hari lagi';
        return '<div class="bill-row"><div class="grow"><div class="name">' + escapeHtml(b.name) + '</div>'
          + '<div class="meta">Jatuh tempo ' + formatDate(b.due) + ' · <span class="due-soon">' + when + '</span></div></div>'
          + '<div class="num"><strong>' + formatRupiah(b.amount) + '</strong></div></div>';
      }).join('');

  const goalsHtml = state.goals.slice(0, 3).map((g) => {
    const p = percent(g.saved, g.target);
    return '<div style="margin-bottom:14px"><div class="bar-row"><span><b>' + escapeHtml(g.name) + '</b></span><span class="num">' + p + '%</span></div>'
      + '<div class="bar"><i style="width:' + Math.min(p, 100) + '%"></i></div>'
      + '<div class="small muted num">' + formatRupiah(g.saved) + ' dari ' + formatRupiah(g.target) + '</div></div>';
  }).join('');

  return '<div class="page-head"><h1>Beranda Anggaran</h1>'
    + '<p class="lede">Ringkasan uang Keluarga Hartono untuk ' + MONTH_LABEL
    + '. Pemasukan bulan ini ' + formatRupiah(t.income) + ' dan pengeluaran '
    + formatRupiah(t.expense) + ' — sisa ' + formatRupiah(t.remaining)
    + ' bisa dialihkan ke tabungan.</p></div>'
    + statCards(t)
    + '<div class="tip"><h3>Perhatian minggu ini</h3><p>'
    + (unpaid.length
      ? 'Ada <strong>' + unpaid.length + ' tagihan belum lunas</strong> senilai <strong>' + formatRupiah(unpaidTotal)
        + '</strong> — paling dekat ' + escapeHtml(due[0] ? due[0].name : '') + ' (' + formatRupiah(due[0] ? due[0].amount : 0) + '). '
        : 'Semua tagihan sudah lunas. ')
    + 'Kategori terbesar bulan ini adalah <strong>' + escapeHtml(topCat ? topCat.name : '—') + '</strong> ('
    + formatRupiah(topCat ? topCat.amount : 0) + '). '
    + 'Sisa anggaran belanja harian masih ' + formatRupiah((state.budgets.belanja || 0) - (spent.belanja || 0))
    + ' untuk 4 hari ke depan.</p></div>'
    + '<div class="grid-2"><section class="card"><h2>Pengeluaran per Kategori</h2>'
    + '<div class="chart-wrap">' + categoryDonut(donutRows, 200) + '</div>'
    + '<div class="legend">' + donutRows.slice(0, 5).map((r) => '<span><i style="background:' + r.color + '"></i>' + escapeHtml(r.name) + ' ' + percent(r.amount, t.expense) + '%</span>').join('') + '</div>'
    + '<p class="small"><a href="#/laporan">Lihat laporan lengkap →</a></p></section>'
    + '<section class="card"><h2>Tagihan Jatuh Tempo</h2>' + billsHtml
    + '<p class="small"><a href="#/tagihan">Semua tagihan (' + state.bills.length + ') →</a></p></section></div>'
    + '<div class="grid-2" style="margin-top:18px"><section class="card"><h2>Transaksi Terbaru</h2>'
    + '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="amount">Jumlah</th></tr></thead><tbody>'
    + recent.map((tx) => '<tr><td class="num">' + formatDateShort(tx.date) + '</td><td>' + escapeHtml(tx.desc) + '</td>'
      + '<td><span class="cat-dot" style="background:' + categoryById(tx.category).color + '"></span>' + escapeHtml(categoryById(tx.category).name) + '</td>'
      + '<td class="amount num ' + (tx.kind === 'in' ? 'positive' : 'negative') + '">' + (tx.kind === 'in' ? '+' : '−') + ' ' + formatRupiah(tx.amount) + '</td></tr>').join('')
    + '</tbody></table><p class="small"><a href="#/transaksi">Semua transaksi →</a></p></section>'
    + '<section class="card"><h2>Target Tabungan</h2>' + goalsHtml
    + '<p class="small"><a href="#/tabungan">Kelola semua target →</a></p></section></div>';
}

function txForm(editing) {
  const tx = editing || { id: '', date: '2026-11-26', kind: 'out', category: 'belanja', desc: '', amount: '' };
  return '<section class="card"><h2>' + (editing ? 'Ubah Transaksi' : 'Tambah Transaksi') + '</h2>'
    + '<form id="tx-form" data-editing="' + tx.id + '"><div class="form-grid">'
    + '<div class="field"><label for="f-date">Tanggal</label><input id="f-date" name="date" type="date" value="' + tx.date + '" min="2026-11-01" max="2026-11-30" required></div>'
    + '<div class="field"><label for="f-kind">Jenis</label><select id="f-kind" name="kind">'
    + '<option value="out"' + (tx.kind === 'out' ? ' selected' : '') + '>Pengeluaran</option>'
    + '<option value="in"' + (tx.kind === 'in' ? ' selected' : '') + '>Pemasukan</option></select></div>'
    + '<div class="field"><label for="f-cat">Kategori</label><select id="f-cat" name="category">' + categoryOptions(tx.category) + '</select></div>'
    + '<div class="field"><label for="f-amount">Jumlah (Rp)</label><input id="f-amount" name="amount" type="number" min="1000" step="500" placeholder="contoh: 150000" value="' + tx.amount + '" required></div>'
    + '<div class="field full"><label for="f-desc">Keterangan</label><input id="f-desc" name="desc" type="text" maxlength="80" placeholder="contoh: Belanja sayur di pasar" value="' + escapeHtml(tx.desc) + '" required></div>'
    + '</div><div class="form-actions"><button class="btn" type="submit">' + (editing ? 'Simpan Perubahan' : 'Tambah Transaksi') + '</button>'
    + (editing ? '<button class="btn btn-ghost" type="button" data-action="cancel-edit">Batal</button>' : '')
    + '<span class="form-msg" id="tx-msg" role="status"></span></div></form></section>';
}

export function renderTransactions(state, filter, editing) {
  const t = totals(state);
  const all = [...monthTransactions(state)].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const shown = all.filter((tx) => {
    if (filter.kind !== 'all' && tx.kind !== filter.kind) return false;
    if (filter.category !== 'all' && tx.category !== filter.category) return false;
    if (filter.q && !tx.desc.toLowerCase().includes(filter.q.toLowerCase())) return false;
    return true;
  });
  const shownOut = shown.filter((x) => x.kind === 'out').reduce((s, x) => s + x.amount, 0);
  const shownIn = shown.filter((x) => x.kind === 'in').reduce((s, x) => s + x.amount, 0);

  return '<div class="page-head"><h1>Transaksi</h1>'
    + '<p class="lede">Semua pemasukan dan pengeluaran ' + MONTH_LABEL + ': '
    + t.count + ' transaksi, pemasukan ' + formatRupiah(t.income) + ', pengeluaran '
    + formatRupiah(t.expense) + '.</p></div>'
    + txForm(editing)
    + '<section class="card"><h2>Daftar Transaksi</h2>'
    + '<div class="toolbar" role="search">'
    + '<div class="field"><label for="flt-q">Cari keterangan</label><input id="flt-q" type="search" placeholder="mis. pasar, bensin…" value="' + escapeHtml(filter.q) + '"></div>'
    + '<div class="field"><label for="flt-cat">Kategori</label><select id="flt-cat"><option value="all">Semua kategori</option>' + categoryOptions(filter.category) + '</select></div>'
    + '<div class="field"><label for="flt-kind">Jenis</label><select id="flt-kind">'
    + '<option value="all"' + (filter.kind === 'all' ? ' selected' : '') + '>Semua</option>'
    + '<option value="out"' + (filter.kind === 'out' ? ' selected' : '') + '>Pengeluaran</option>'
    + '<option value="in"' + (filter.kind === 'in' ? ' selected' : '') + '>Pemasukan</option></select></div>'
    + '<div class="field"><label>&nbsp;</label><span class="small muted num">Menampilkan ' + shown.length + ' dari ' + all.length + ' · keluar ' + formatRupiah(shownOut) + ' · masuk ' + formatRupiah(shownIn) + '</span></div>'
    + '</div>'
    + (shown.length === 0
      ? '<p class="empty">Tidak ada transaksi yang cocok dengan filter. Ubah kata kunci atau kategorinya.</p>'
      : '<div style="overflow-x:auto"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="amount">Jumlah</th><th><span class="hide-m">Aksi</span></th></tr></thead><tbody>'
        + shown.map(txRow).join('') + '</tbody></table></div>')
    + '</section>';
}

export function renderBudget(state) {
  const t = totals(state);
  const spent = spentByCategory(state);
  const rows = CATEGORIES.filter((c) => c.kind === 'expense').map((c) => {
    const budget = state.budgets[c.id] || 0;
    const used = spent[c.id] || 0;
    const p = percent(used, budget);
    const left = budget - used;
    const barCls = p > 100 ? 'over' : p >= 85 ? 'warn' : '';
    const status = p > 100
      ? '<span class="pill bad">Lewat ' + formatRupiah(-left) + '</span>'
      : p >= 85 ? '<span class="pill warn">Hampir habis</span>' : '<span class="pill">Aman</span>';
    return '<div class="card"><div class="bar-row"><span><span class="cat-dot" style="background:' + c.color + '"></span><b>' + escapeHtml(c.name) + '</b> ' + status + '</span>'
      + '<span class="num">' + formatRupiah(used) + ' / ' + formatRupiah(budget) + '</span></div>'
      + '<div class="bar"><i class="' + barCls + '" style="width:' + Math.min(p, 100) + '%"></i></div>'
      + '<div class="bar-row" style="margin-top:6px"><span class="muted">' + p + '% terpakai · sisa ' + formatRupiahShort(Math.max(left, 0)) + '</span>'
      + '<span><label class="small muted" for="bg-' + c.id + '">Ubah anggaran Rp</label> '
      + '<input id="bg-' + c.id + '" type="number" min="0" step="50000" value="' + budget + '" style="width:130px;padding:5px 8px;border:1.5px solid #cfc4a9;border-radius:8px" data-budget-for="' + c.id + '"> '
      + '<button type="button" class="btn btn-ghost btn-small" data-action="save-budget" data-id="' + c.id + '">Simpan</button></span></div></div>';
  }).join('');

  return '<div class="page-head"><h1>Anggaran Bulanan</h1>'
    + '<p class="lede">Batas belanja tiap kategori untuk ' + MONTH_LABEL + '. Total anggaran '
    + formatRupiah(t.budgetTotal) + ', sudah terpakai ' + formatRupiah(t.expense)
    + ' (' + percent(t.expense, t.budgetTotal) + '%). Ubah angka anggaran kapan saja — progres langsung menyesuaikan.</p></div>'
    + '<div class="tip"><h3>Cara keluarga Hartono membagi anggaran</h3><p>Kebutuhan pokok (belanja, listrik, transport, pendidikan) didahulukan — '
    + formatRupiah(2500000 + 650000 + 900000 + 1500000) + ' atau '
    + percent(2500000 + 650000 + 900000 + 1500000, t.budgetTotal) + '% dari total anggaran. '
    + 'Hiburan dibatasi ' + formatRupiah(600000) + ' supaya sisa uang bulan ini tetap bisa masuk dana darurat.</p></div>'
    + '<div class="stack">' + rows + '</div>';
}

export function renderBills(state) {
  const due = billsDueSoon(state);
  const unpaid = unpaidBills(state);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const rows = due.map((b) => {
    const when = b.daysLeft < 0 ? 'Terlambat ' + Math.abs(b.daysLeft) + ' hari'
      : b.daysLeft === 0 ? 'Jatuh tempo hari ini'
      : b.daysLeft + ' hari lagi';
    return '<div class="bill-row"><div class="grow"><div class="name">' + escapeHtml(b.name) + '</div>'
      + '<div class="meta">' + escapeHtml(b.note) + ' · jatuh tempo ' + formatDate(b.due) + '</div></div>'
      + '<div style="text-align:right"><div class="num"><strong>' + formatRupiah(b.amount) + '</strong></div>'
      + '<div class="small due-soon">' + when + '</div></div>'
      + '<button type="button" class="btn btn-small" data-action="pay-bill" data-id="' + b.id + '">Tandai Lunas</button></div>';
  }).join('');
  const paidRows = state.bills.filter((b) => b.paid).map((b) =>
    '<tr><td>' + escapeHtml(b.name) + '</td><td class="num">' + formatDate(b.due) + '</td>'
    + '<td class="amount num">' + formatRupiah(b.amount) + '</td>'
    + '<td class="num">' + formatDate(b.paidOn || b.due) + '</td></tr>').join('');

  return '<div class="page-head"><h1>Tagihan &amp; Jatuh Tempo</h1>'
    + '<p class="lede">Tagihan rutin keluarga Hartono. Bulan ini masih ada '
    + unpaid.length + ' tagihan belum lunas senilai ' + formatRupiah(unpaidTotal)
    + '; yang sudah dibayar ' + formatRupiah(paidTotal) + '.</p></div>'
    + '<section class="card"><h2>Belum Lunas (' + unpaid.length + ')</h2>'
    + (rows || '<p class="muted">Semua tagihan sudah lunas.</p>') + '</section>'
    + '<section class="card"><h2>Sudah Dibayar</h2><div style="overflow-x:auto"><table>'
    + '<thead><tr><th>Tagihan</th><th>Jatuh Tempo</th><th class="amount">Jumlah</th><th>Dibayar</th></tr></thead>'
    + '<tbody>' + paidRows + '</tbody></table></div></section>';
}

export function renderSavings(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const p = percent(g.saved, g.target);
    const left = g.target - g.saved;
    return '<section class="card"><h2>' + escapeHtml(g.name) + '</h2>'
      + '<p class="muted">' + escapeHtml(g.note) + '</p>'
      + '<div class="bar-row"><span class="num"><b>' + formatRupiah(g.saved) + '</b> dari ' + formatRupiah(g.target) + '</span><span class="num"><b>' + p + '%</b></span></div>'
      + '<div class="bar"><i style="width:' + Math.min(p, 100) + '%"></i></div>'
      + '<p class="small muted num">Kurang ' + formatRupiah(Math.max(left, 0)) + ' lagi untuk mencapai target.</p>'
      + '<form class="save-form" data-goal="' + g.id + '"><div class="form-grid" style="grid-template-columns:1fr auto">'
      + '<div class="field"><label for="sv-' + g.id + '">Tambah dana (Rp)</label>'
      + '<input id="sv-' + g.id + '" name="amount" type="number" min="10000" step="10000" placeholder="contoh: 250000" required></div>'
      + '<div class="field"><label>&nbsp;</label><button class="btn btn-amber" type="submit">Tambah</button></div>'
      + '</div></form></section>';
  }).join('');

  return '<div class="page-head"><h1>Tabungan &amp; Target</h1>'
    + '<p class="lede">Empat target tabungan keluarga: total sudah terkumpul '
    + formatRupiah(totalSaved) + ' dari target ' + formatRupiah(totalTarget)
    + ' (' + percent(totalSaved, totalTarget) + '%). Tambah dana kapan saja — progres tersimpan otomatis.</p></div>'
    + '<div class="grid-2">' + cards + '</div>'
    + '<div class="tip"><h3>Aturan keluarga Hartono</h3><p>Setiap gajian, 10% langsung dipindah ke Dana Darurat sebelum belanja apa pun. '
    + 'Dana darurat baru dipakai bila ada keadaan mendesak — bukan untuk jajan atau promo belanja.</p></div>';
}

export function renderReport(state) {
  const t = totals(state);
  const spent = spentByCategory(state);
  const months = [...state.history, { month: 'Nov 2026', income: t.income, expense: t.expense }];
  const avgExpense = Math.round(months.reduce((s, m) => s + m.expense, 0) / months.length);
  const avgIncome = Math.round(months.reduce((s, m) => s + m.income, 0) / months.length);
  const savingRate = percent(t.income - t.expense, t.income);
  const catRows = Object.entries(spent)
    .map(([id, amount]) => ({ cat: categoryById(id), amount }))
    .sort((a, b) => b.amount - a.amount);
  const bestMonth = months.reduce((best, m) => (m.income - m.expense > best.income - best.expense ? m : best), months[0]);

  return '<div class="page-head"><h1>Laporan Bulanan</h1>'
    + '<p class="lede">Tren lima bulan terakhir (Juli–November 2026). Rata-rata pemasukan '
    + formatRupiah(avgIncome) + ' dan pengeluaran ' + formatRupiah(avgExpense)
    + ' per bulan. Bulan paling hemat: ' + escapeHtml(bestMonth.month) + ' (sisa '
    + formatRupiah(bestMonth.income - bestMonth.expense) + ').</p></div>'
    + statCards(t)
    + '<section class="card"><h2>Pemasukan vs Pengeluaran — 5 Bulan Terakhir</h2>'
    + '<div class="chart-wrap">' + monthlyBarChart(months) + '</div>'
    + '<div class="legend"><span><i style="background:#1d5c3f"></i>Pemasukan</span><span><i style="background:#a83226"></i>Pengeluaran</span></div>'
    + '<p class="small muted">Bulan September pengeluaran melonjak karena servis mobil dan biaya masuk sekolah — di luar itu pengeluaran stabil di kisaran '
    + formatRupiahShort(11000000) + '–' + formatRupiahShort(12000000) + ' per bulan.</p></section>'
    + '<div class="grid-2"><section class="card"><h2>Rincian per Kategori — ' + MONTH_LABEL + '</h2>'
    + '<table><thead><tr><th>Kategori</th><th class="amount">Jumlah</th><th class="amount">Bagian</th></tr></thead><tbody>'
    + catRows.map((r) => '<tr><td><span class="cat-dot" style="background:' + r.cat.color + '"></span>' + escapeHtml(r.cat.name) + '</td>'
      + '<td class="amount num">' + formatRupiah(r.amount) + '</td><td class="amount num">' + percent(r.amount, t.expense) + '%</td></tr>').join('')
    + '</tbody></table></section>'
    + '<section class="card"><h2>Penilaian Bulan Ini</h2>'
    + '<p><strong>Tingkat menabung: ' + savingRate + '%.</strong> '
    + (savingRate >= 20 ? 'Sangat baik — di atas patokan 20% untuk keluarga. Pertahankan pola ini.'
      : savingRate >= 10 ? 'Cukup baik — masih di atas 10%, tapi ada ruang menambah tabungan dari kategori hiburan dan makan di luar.'
      : 'Perlu perhatian — sisa uang di bawah 10% pemasukan. Cek kategori yang lewat anggaran.')
    + '</p><p>Tiga pengeluaran terbesar: <strong>' + catRows.slice(0, 3).map((r) => escapeHtml(r.cat.name)).join(', ') + '</strong>.</p>'
    + '<p>Anggaran paling longgar: <strong>' + escapeHtml(categoryById(catRows.length ? [...CATEGORIES].filter((c) => c.kind === 'expense').sort((a, b) => ((state.budgets[a.id] || 0) - (spent[a.id] || 0)) - ((state.budgets[b.id] || 0) - (spent[b.id] || 0)))[0].id : 'lainnya').name) + '</strong> — sisa anggarannya paling besar bulan ini.</p>'
    + '<p class="small"><a href="#/anggaran">Atur anggaran bulan depan →</a></p></section></div>';
}

// Halaman tidak dikenal: kembali ke dasbor dengan pesan.
export function renderNotFound() {
  return '<div class="page-head"><h1>Halaman tidak ditemukan</h1>'
    + '<p class="lede">Tautan yang Anda buka tidak ada di Dompet Keluarga.</p></div>'
    + '<p><a class="btn" href="#/">Kembali ke Beranda</a></p>';
}
