# Stage 08 — Formulir dan footer

## Cakupan dan hasil

Dialog dan Sheet berbagi satu badan gulir dan footer persistennya. Validasi memfokuskan isian pertama, draf dilindungi saat menutup dan submit ulang diblokir saat menunggu. Kolom referensi memakai Combobox Base UI. Preview memakai perhitungan rupiah dan konversi yang sudah divalidasi. TypeScript, lint terarah, build, dan 1 regresi Chromium 320 × 520 lulus.

## Keputusan dan keamanan

Draf dibandingkan dengan nilai awal form, tanpa requestKey. Peringatan unload hanya aktif selama dialog isian terbuka. Pemeriksaan Chrome memakai tinggi viewport terbatasi sebagai simulasi ruang keyboard. Tidak ada migrasi atau perubahan lingkungan produksi.

## Handoff

Riwayat berkas ini menunjuk commit lokal tahap ini. Lanjutkan sesuai urutan dalam spesifikasi Operational UX.
