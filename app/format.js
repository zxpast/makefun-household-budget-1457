// Format angka dan tanggal untuk Dompet Keluarga (rupiah, tanggal Indonesia).

export function formatRupiah(amount) {
  const value = Math.round(amount);
  return 'Rp' + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatRupiahShort(amount) {
  if (amount >= 1000000) {
    const jt = amount / 1000000;
    return 'Rp' + (Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (amount >= 1000) return 'Rp' + Math.round(amount / 1000) + ' rb';
  return formatRupiah(amount);
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return d + ' ' + MONTH_NAMES[m - 1] + ' ' + y;
}

export function formatDateShort(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return d + ' ' + MONTH_NAMES[m - 1].slice(0, 3);
}

export function percent(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
