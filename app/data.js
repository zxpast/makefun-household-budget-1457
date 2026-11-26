// Data contoh + penyimpanan Dompet Keluarga.
// Semua angka adalah contoh keluarga Hartono, November 2026. State hidup
// (transaksi, anggaran, tagihan, tabungan) disimpan di localStorage di bawah
// satu kunci; bila penyimpanan tidak tersedia, situs tetap jalan di memori.

export const STORE_KEY = 'dompet-keluarga-v1';
export const MONTH_LABEL = 'November 2026';
export const MONTH_PREFIX = '2026-11';

// Kategori: nama, warna untuk grafik, dan jenisnya.
export const CATEGORIES = [
  { id: 'gaji', name: 'Gaji & Pemasukan', color: '#1d5c3f', kind: 'income' },
  { id: 'belanja', name: 'Belanja Harian', color: '#c47f17', kind: 'expense' },
  { id: 'makan', name: 'Makan & Jajan', color: '#d97706', kind: 'expense' },
  { id: 'transport', name: 'Transport & Bensin', color: '#2c5f7c', kind: 'expense' },
  { id: 'listrik', name: 'Listrik & Air', color: '#7c5cbf', kind: 'expense' },
  { id: 'internet', name: 'Internet & HP', color: '#3f7d8c', kind: 'expense' },
  { id: 'pendidikan', name: 'Pendidikan Anak', color: '#4a7c2c', kind: 'expense' },
  { id: 'kesehatan', name: 'Kesehatan', color: '#a83226', kind: 'expense' },
  { id: 'hiburan', name: 'Hiburan & Rekreasi', color: '#b0528a', kind: 'expense' },
  { id: 'cicilan', name: 'Cicilan & Utang', color: '#6b7280', kind: 'expense' },
  { id: 'rumah', name: 'Rumah & Perawatan', color: '#8a6d3b', kind: 'expense' },
  { id: 'lainnya', name: 'Lainnya', color: '#9ca3af', kind: 'expense' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Anggaran bulanan per kategori pengeluaran (rupiah).
export function seedBudgets() {
  return {
    belanja: 2500000,
    makan: 1200000,
    transport: 900000,
    listrik: 650000,
    internet: 550000,
    pendidikan: 1500000,
    kesehatan: 500000,
    hiburan: 600000,
    cicilan: 1800000,
    rumah: 400000,
    lainnya: 300000,
  };
}

// Tagihan rutin: jatuh tempo (tanggal), jumlah, dan status lunas.
export function seedBills() {
  return [
    { id: 'b1', name: 'Listrik PLN', due: '2026-11-20', amount: 487000, paid: true, paidOn: '2026-11-18', note: 'Token + tagihan pascabayar' },
    { id: 'b2', name: 'Air PDAM', due: '2026-11-15', amount: 163000, paid: true, paidOn: '2026-11-14', note: 'Pemakaian 18 m³' },
    { id: 'b3', name: 'Internet IndiHome', due: '2026-11-10', amount: 385000, paid: true, paidOn: '2026-11-09', note: 'Paket 50 Mbps' },
    { id: 'b4', name: 'BPJS Kesehatan', due: '2026-11-10', amount: 210000, paid: true, paidOn: '2026-11-10', note: '4 jiwa, kelas 2' },
    { id: 'b5', name: 'Cicilan Motor', due: '2026-11-05', amount: 1450000, paid: true, paidOn: '2026-11-05', note: 'Angsuran ke-14 dari 35' },
    { id: 'b6', name: 'SPP Sekolah Dimas', due: '2026-11-07', amount: 750000, paid: true, paidOn: '2026-11-06', note: 'Kelas 5 SD' },
    { id: 'b7', name: 'Les Piano Nara', due: '2026-11-28', amount: 400000, paid: false, paidOn: null, note: '4x pertemuan/bulan' },
    { id: 'b8', name: 'Iuran RT / RW', due: '2026-11-25', amount: 50000, paid: false, paidOn: null, note: 'Keamanan + kebersihan' },
    { id: 'b9', name: 'Langganan Streaming', due: '2026-11-27', amount: 99000, paid: false, paidOn: null, note: 'Paket keluarga' },
    { id: 'b10', name: 'Asuransi Jiwa', due: '2026-11-30', amount: 350000, paid: false, paidOn: null, note: 'Premi bulanan Andi' },
  ];
}

// Target tabungan: jumlah yang sudah terkumpul vs target.
export function seedGoals() {
  return [
    { id: 'g1', name: 'Dana Darurat', target: 20000000, saved: 12450000, note: 'Cadangan 3 bulan pengeluaran pokok' },
    { id: 'g2', name: 'Liburan Keluarga ke Yogyakarta', target: 5000000, saved: 2150000, note: 'Berangkat libur sekolah Desember' },
    { id: 'g3', name: 'Dana Pendidikan Anak', target: 10000000, saved: 3800000, note: 'Untuk masuk SMP Dimas tahun depan' },
    { id: 'g4', name: 'Ganti Kulkas', target: 4500000, saved: 1200000, note: 'Kulkas lama sudah 12 tahun' },
  ];
}

// Riwayat 5 bulan terakhir untuk grafik laporan (di luar November ini).
export function seedHistory() {
  return [
    { month: 'Jul 2026', income: 15800000, expense: 11200000 },
    { month: 'Agu 2026', income: 16100000, expense: 10900000 },
    { month: 'Sep 2026', income: 15950000, expense: 12400000 },
    { month: 'Okt 2026', income: 16300000, expense: 11800000 },
  ];
}

// Transaksi contoh: [tanggal, deskripsi, kategori, jumlah, jenis].
// Jumlah selalu positif; jenis 'in' pemasukan, 'out' pengeluaran.
const SEED_ROWS = [
  ['2026-11-01', 'Gaji Andi — PT Nusantara Logistik', 'gaji', 8500000, 'in'],
  ['2026-11-01', 'Gaji Sari — Klinik Sehat Bersama', 'gaji', 6200000, 'in'],
  ['2026-11-01', 'Belanja pasar pagi', 'belanja', 185000, 'out'],
  ['2026-11-02', 'Bensin motor (Pertalite)', 'transport', 50000, 'out'],
  ['2026-11-02', 'Sayur & buah pasar', 'belanja', 120000, 'out'],
  ['2026-11-03', 'Makan siang keluarga di warteg', 'makan', 85000, 'out'],
  ['2026-11-04', 'Belanja bulanan supermarket', 'belanja', 742000, 'out'],
  ['2026-11-05', 'Cicilan motor — angsuran ke-14', 'cicilan', 1450000, 'out'],
  ['2026-11-06', 'SPP Sekolah Dimas', 'pendidikan', 750000, 'out'],
  ['2026-11-06', 'Ojek online ke kantor', 'transport', 32000, 'out'],
  ['2026-11-07', 'Beli buku & alat tulis Nara', 'pendidikan', 135000, 'out'],
  ['2026-11-08', 'Belanja pasar minggu', 'belanja', 210000, 'out'],
  ['2026-11-09', 'Internet IndiHome', 'internet', 385000, 'out'],
  ['2026-11-10', 'BPJS Kesehatan 4 jiwa', 'kesehatan', 210000, 'out'],
  ['2026-11-10', 'Freelance desain — Sari', 'gaji', 1250000, 'in'],
  ['2026-11-11', 'Makan malam — ayam geprek', 'makan', 98000, 'out'],
  ['2026-11-12', 'Bensin mobil', 'transport', 200000, 'out'],
  ['2026-11-12', 'Servis AC ruang tamu', 'rumah', 175000, 'out'],
  ['2026-11-13', 'Belanja sayur & lauk', 'belanja', 165000, 'out'],
  ['2026-11-14', 'Air PDAM', 'listrik', 163000, 'out'],
  ['2026-11-14', 'Nonton bioskop keluarga', 'hiburan', 240000, 'out'],
  ['2026-11-15', 'Beli obat & vitamin', 'kesehatan', 86000, 'out'],
  ['2026-11-16', 'Belanja bulanan kedua', 'belanja', 385000, 'out'],
  ['2026-11-17', 'Pulsa & paket data Sari', 'internet', 75000, 'out'],
  ['2026-11-18', 'Listrik PLN', 'listrik', 487000, 'out'],
  ['2026-11-18', 'Jual sepeda bekas Dimas', 'gaji', 350000, 'in'],
  ['2026-11-19', 'Jajan anak sekolah', 'makan', 45000, 'out'],
  ['2026-11-20', 'Bensin motor', 'transport', 50000, 'out'],
  ['2026-11-20', 'Les renang Nara', 'pendidikan', 250000, 'out'],
  ['2026-11-21', 'Belanja pasar akhir pekan', 'belanja', 198000, 'out'],
  ['2026-11-22', 'Makan siang — soto keluarga', 'makan', 112000, 'out'],
  ['2026-11-23', 'Cuci mobil & ganti oli', 'transport', 185000, 'out'],
  ['2026-11-24', 'Periksa gigi Dimas', 'kesehatan', 150000, 'out'],
  ['2026-11-24', 'Langganan koran digital', 'hiburan', 49000, 'out'],
  ['2026-11-25', 'Belanja sayur & buah', 'belanja', 142000, 'out'],
  ['2026-11-26', 'Kopi & camilan kantor Andi', 'makan', 68000, 'out'],
];

export function seedTransactions() {
  return SEED_ROWS.map(([date, desc, category, amount, kind], i) => ({
    id: 't' + String(i + 1).padStart(2, '0'),
    date, desc, category, amount, kind,
  }));
}

export function seedState() {
  return {
    transactions: seedTransactions(),
    budgets: seedBudgets(),
    bills: seedBills(),
    goals: seedGoals(),
    history: seedHistory(),
    nextTx: SEED_ROWS.length + 1,
  };
}

// --- Penyimpanan -------------------------------------------------------------

function readStored() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function loadState() {
  return readStored() || seedState();
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORE_KEY);
  } catch {
    // Abaikan: state memori tetap dipakai.
  }
  return seedState();
}

// --- Hitungan ---------------------------------------------------------------

export function monthTransactions(state) {
  return state.transactions.filter((t) => t.date.startsWith(MONTH_PREFIX));
}

export function sumByKind(transactions, kind) {
  return transactions.reduce((sum, t) => (t.kind === kind ? sum + t.amount : sum), 0);
}

export function spentByCategory(state) {
  const spent = {};
  for (const t of monthTransactions(state)) {
    if (t.kind !== 'out') continue;
    spent[t.category] = (spent[t.category] || 0) + t.amount;
  }
  return spent;
}

export function totals(state) {
  const txs = monthTransactions(state);
  const income = sumByKind(txs, 'in');
  const expense = sumByKind(txs, 'out');
  const budgetTotal = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  return { income, expense, remaining: income - expense, budgetTotal, count: txs.length };
}

export function unpaidBills(state) {
  return state.bills.filter((b) => !b.paid);
}

export function billsDueSoon(state, today = '2026-11-26') {
  return state.bills
    .filter((b) => !b.paid)
    .map((b) => ({ ...b, daysLeft: daysBetween(today, b.due) }))
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function daysBetween(from, to) {
  const ms = new Date(to + 'T00:00:00') - new Date(from + 'T00:00:00');
  return Math.round(ms / 86400000);
}
