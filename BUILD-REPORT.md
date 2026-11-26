# BUILD-REPORT — Dompet Keluarga (best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga orisinal berbahasa Indonesia untuk Keluarga Hartono,
November 2026. Dibangun fresh di sesi ini (setelah opening 26 Nov 21:57 WIB).
Repo rencana: zxpast/makefun-household-budget-1457 — BELUM di-push (gh belum login);
JANGAN bundle/submit dari sesi ini (urusan main agent).

## Commit

- `44b58a7` — Dompet Keluarga: situs anggaran rumah tangga
- `980b6bd` — Tambah vendor/makefun-frontend.ts (kit, tidak diubah)
- HEAD: lihat `git log` (BUILD-REPORT.md ikut commit terakhir)

## Isi situs (app/, vanilla JS/CSS, tanpa framework, tanpa network)

| File | Tugas |
|---|---|
| `app/index.html` | Kerangka: header + nav 6 rute + footer |
| `app/style.css` | Seluruh gaya (krem/hijau daun/kunyit, serif judul) |
| `app/data.js` | Data contoh + store localStorage + hitungan |
| `app/format.js` | Format rupiah & tanggal Indonesia |
| `app/charts.js` | Grafik batang + donat SVG murni |
| `app/views.js` | 6 halaman: Beranda, Transaksi, Anggaran, Tagihan, Tabungan, Laporan |
| `app/main.js` | Router hash + semua interaksi |

Fitur yang benar-benar bekerja (terverifikasi via CDP): tambah/ubah/hapus
transaksi, filter cari + kategori + jenis, ubah anggaran per kategori,
tandai tagihan lunas, tambah dana tabungan, reset data contoh. Semua angka
dihitung dari data (36 transaksi contoh Nov 2026: pemasukan Rp16.300.000,
pengeluaran Rp7.677.000, sisa Rp8.623.000, anggaran Rp10.900.000).

## Verifikasi

- `main.ts` 2x ke dir berbeda: **IDENTIK** (`diff -r` kosong).
- Dossier terbit: `out/dossier.json` 532.164 byte (< 1,5 MiB).
- First load: **7 file, 16.736 byte gzip-9** (53.715 raw); `import()` kemudian: 0.
- URL absolut di source app/: **0**.
- CDP (Playwright Chromium 131, headless): 0 console error, 0 failed request,
  0 request eksternal (satu-satunya URL data: adalah ikon date-picker bawaan Chrome).
- Cek interaksi: tambah transaksi 36→37 baris + pesan sukses; filter "pulsa"
  → 2 baris; anggaran 11 input; tagihan 4→3 saat dilunasi; tabungan 4 form;
  laporan 1 SVG; kembali ke beranda OK.

## Screenshot (render asli di Chromium, JPEG q82)

| File | Ukuran | Dimensi |
|---|---|---|
| `screenshots/1-dashboard.jpg` (cover) | 116.748 byte | 1280×800 |
| `screenshots/2-transactions.jpg` | 74.064 byte | 1280×800 |
| `screenshots/3-budget.jpg` | 103.763 byte | 1280×800 |
| `screenshots/4-phone.jpg` | 61.623 byte | 390×844 |

Semua < 256 KiB, sisi panjang ≤ 1280, sisi pendek ≥ 360.

## Catatan / blocker

- `/opt/meta-chromium/chrome` TIDAK bisa jalan di VM ini (error "Hatch WebGL
  domain policy is required for browser startup"). Screenshot memakai Chromium
  Playwright `~/.cache/ms-playwright/chromium-1148/chrome-linux/chrome` — jalan
  normal dengan CDP. Bukan blocker.
- `main.ts` + `serve.ts` ditulis sendiri di sesi ini (perilaku sama seperti
  starter) agar entrypoint punya baris authored; `vendor/makefun-frontend.ts`
  + `LICENSE` disalin byte-identik dari starter (sha256 vendor terverifikasi).
- Kit hasil ekstrak + `kit.tar.gz` TIDAK ikut commit (untracked, sengaja).
- Dua jebakan saat pengambilan screenshot (sudah diperbaiki di skrip
  `/tmp/shots-budget.mjs`): (1) event `submit` hasil dispatch harus
  `bubbles:true` supaya sampai ke listener di `document`; (2) setelah
  `localStorage.clear()` wajib muat ulang penuh — navigasi hash saja tidak
  memuat ulang modul, sehingga state hasil cek interaksi sempat terbawa ke
  screenshot pertama (diperbaiki, shot ulang dari state bersih terverifikasi).
