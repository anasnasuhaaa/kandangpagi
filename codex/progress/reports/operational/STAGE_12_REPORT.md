# Stage 12 — Navigasi, tema, dan laporan

## Cakupan dan hasil

Sidebar dikelompokkan, breadcrumb Pakan mengikuti bagian aktif, dan menu menyediakan Terang, Gelap, serta Sistem. Laporan meletakkan PDF di cakupan yang diterapkan, menampilkan kriteria, dan menyediakan lompatan bagian. Tanggal ringkas diterapkan di tabel Pakan tanpa mengubah urutan. TypeScript, lint terarah, build dan 4 skenario Chromium lulus.

## Keputusan dan keamanan

Tema Sistem memakai kolom profil yang sudah mendukung nilainya. Filter laporan tetap menerima tanggal opsional. Pengujian pertama menemukan URL font lokal yang tidak dapat dibaca Chromium. Build ulang dengan cermin HTTP loopback untuk 12 berkas Poppins WOFF2 memperbaikinya, tanpa perubahan pada konfigurasi font proyek. Tidak ada migrasi atau perubahan lingkungan produksi.

## Handoff

Riwayat berkas ini menunjuk commit lokal tahap ini. Lanjutkan sesuai urutan dalam spesifikasi Operational UX.
