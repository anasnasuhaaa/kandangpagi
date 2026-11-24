# Stage 06 — Ringkasan per peran

## Cakupan dan hasil

Prioritas bagian dibedakan menurut peran farm. Pemilik memperoleh pintasan laporan sesuai cakupan. Reseller memperoleh ringkasan penjualan dan kas harian serta tautan tab dan laporan usahanya. TypeScript dan lint terarah lulus.

## Keputusan dan keamanan

Komposisi farm dibagi melalui satu kebijakan urutan. Tampilan Reseller hanya memakai proyeksi resellerView yang sudah dibatasi ruang kerja sesi, termasuk faktor konversi yang tersimpan. Tidak ada migrasi atau perubahan lingkungan produksi.

## Handoff

Riwayat berkas ini menunjuk commit lokal tahap ini. Lanjutkan sesuai urutan dalam spesifikasi Operational UX.
