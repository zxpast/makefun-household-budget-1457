# CANDIDATES — best-household-budget-site-20261126-1457

## Candidate 1 (submitted): Dompet Keluarga

Situs anggaran rumah tangga orisinal berbahasa Indonesia, vanilla JS/CSS
tanpa framework, tanpa network request. Enam halaman (Beranda, Transaksi,
Anggaran, Tagihan, Tabungan, Laporan) dengan data contoh Keluarga Hartono
November 2026: 36 transaksi, pemasukan Rp16.300.000, pengeluaran
Rp7.677.000, sisa Rp8.623.000, anggaran Rp10.900.000.

Fitur yang bekerja: tambah/ubah/hapus transaksi, filter cari + kategori +
jenis, ubah anggaran per kategori, tandai tagihan lunas, tambah dana
tabungan, reset data contoh. Semua angka dihitung dari data; state tersimpan
di localStorage.

Verifikasi: main.ts 2x byte-identik; dossier 532.164 byte; first load
7 file, 16.736 byte gzip-9; 0 URL absolut; 0 console error / 0 request
eksternal (CDP); 4 screenshot render asli (3 desktop 1280x800 + 1 HP
390x844, semua < 256 KiB).
