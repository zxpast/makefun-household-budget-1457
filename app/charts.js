// Grafik SVG murni untuk Dompet Keluarga: batang pemasukan vs pengeluaran
// per bulan dan donat pengeluaran per kategori. Tanpa pustaka, tanpa gambar.

import { formatRupiahShort, escapeHtml } from './format.js';

// Grafik batang ganda: tiap bulan dua batang (pemasukan hijau, pengeluaran merah).
export function monthlyBarChart(months, width = 640, height = 260) {
  const padL = 58, padB = 28, padT = 14, padR = 8;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.expense)), 1);
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const slot = innerW / months.length;
  const barW = Math.min(26, (slot - 18) / 2);
  const y = (v) => padT + innerH - (v / max) * innerH;
  const gridLines = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + innerH * (1 - f);
    return '<line x1="' + padL + '" y1="' + gy + '" x2="' + (width - padR) + '" y2="' + gy + '" stroke="#e3dac7" stroke-width="1"/>'
      + '<text x="' + (padL - 6) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="#5b6a58">'
      + formatRupiahShort(max * f) + '</text>';
  }).join('');
  const bars = months.map((m, i) => {
    const cx = padL + slot * i + slot / 2;
    return '<rect x="' + (cx - barW - 2) + '" y="' + y(m.income) + '" width="' + barW + '" height="' + (padT + innerH - y(m.income)) + '" rx="3" fill="#1d5c3f"/>'
      + '<rect x="' + (cx + 2) + '" y="' + y(m.expense) + '" width="' + barW + '" height="' + (padT + innerH - y(m.expense)) + '" rx="3" fill="#a83226"/>'
      + '<text x="' + cx + '" y="' + (height - 8) + '" text-anchor="middle" font-size="12" fill="#22301f">' + escapeHtml(m.month) + '</text>';
  }).join('');
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Grafik batang pemasukan dan pengeluaran per bulan">'
    + gridLines + bars + '</svg>';
}

// Donat pengeluaran per kategori; irisan kecil (<3%) digabung jadi "Lainnya".
export function categoryDonut(rows, size = 240) {
  const total = rows.reduce((s, r) => s + r.amount, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, hole = r * 0.62;
  const merged = [];
  let other = 0;
  for (const row of rows) {
    if (row.amount / total < 0.03) other += row.amount;
    else merged.push(row);
  }
  if (other > 0) merged.push({ name: 'Lainnya', amount: other, color: '#9ca3af' });
  let angle = -Math.PI / 2;
  const slices = merged.map((row) => {
    const frac = row.amount / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const ix0 = cx + hole * Math.cos(a1), iy0 = cy + hole * Math.sin(a1);
    const ix1 = cx + hole * Math.cos(a0), iy1 = cy + hole * Math.sin(a0);
    const path = frac >= 0.999
      ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + row.color + '"/>'
        + '<circle cx="' + cx + '" cy="' + cy + '" r="' + hole + '" fill="#fffdf8"/>'
      : '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1)
        + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1)
        + ' L ' + ix0.toFixed(1) + ' ' + iy0.toFixed(1)
        + ' A ' + hole + ' ' + hole + ' 0 ' + large + ' 0 ' + ix1.toFixed(1) + ' ' + iy1.toFixed(1)
        + ' Z" fill="' + row.color + '"/>';
    return path;
  }).join('');
  const top = merged.length ? merged[0] : null;
  const topPct = top ? Math.round((top.amount / total) * 100) : 0;
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Donat pengeluaran per kategori">'
    + slices
    + '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#123d2a">'
    + topPct + '% terbesar</text>'
    + '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" font-size="11" fill="#5b6a58">pengeluaran bulan ini</text>'
    + '</svg>';
}
