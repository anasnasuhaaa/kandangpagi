# Laporan Operational UX & Dashboard Enhancement

Perubahan 14 tahap dikerjakan pada `main` dengan baseline `ac10cd6`. Seluruh modul tetap menggunakan App Router, shadcn Base UI, Poppins, dan tema merah Kandang Pagi.

## Dashboard dan pencatatan

- Administrator melihat tindakan dan cakupan pencatatan hari ini, kondisi yang perlu perhatian, serta grafik produksi dan kas yang sah. ABK melihat alur operasional tanpa kas farm atau antrean persetujuan. Pemilik melihat produksi, populasi, kesehatan, kas yang diizinkan, dan tautan laporan baca-saja. Reseller tetap di `/reseller` dengan stok, penjualan, kas, dan laporan ruang kerjanya sendiri.
- Tren berasal dari proyeksi populasi akhir hari, panen efektif, hasil rekonsiliasi pakan, dan agregat kas bertanggal. Grafik mengosongkan hari tanpa observasi lengkap. HHP memakai baseline kelompok. FCR memakai konsumsi terukur dan berat aktual seluruh telur. Nominal kas memakai BigInt dan punya tabel eksak ketika berada di luar rentang yang aman untuk grafik. Konversi Reseller mengikuti versi satuan yang tersimpan.
- Pintasan membuka formulir yang sudah ada melalui intent yang diperiksa berdasarkan rute, tab, hak akses dan prasyarat. Intent dihapus setelah digunakan. Cakupan panen memakai kandang dengan kelompok yang hadir. Sisa pakan memakai pasangan kandang–pakan dalam rekonsiliasi. Distribusi memakai jumlah catatan efektif. Panel perhatian menghitung kategori vaksin, telur belum sortir, dan koreksi tertunda khusus Administrator. Cakupan operasional hari ini terpisah dari filter historis.

## Alur lintas modul

- Toolbar memakai pencarian dengan submit eksplisit, preset WIB inklusif, tanggal snapshot jika relevan, chip, filter lanjutan dan reset. Perpindahan tab membawa parameter yang kompatibel. Tabel independen mempertahankan namespace masing-masing.
- Tabel lebar menyimpan pilihan kolom selama tampilan terbuka. Kolom identitas dan urutan aktif tetap terlihat. Detail baca-saja memakai bidang yang sudah diizinkan. Kolom aksi stabil dan header lengket dibatasi pada tabel panjang. Ukuran 12, 25 dan 50 didukung, dengan bawaan audit dan laporan tetap 15.
- Formulir memiliki badan gulir, footer tetap, perlindungan draf, fokus galat, pilihan yang dapat dicari dan preview eksak sesuai input. Konfirmasi transaksi dan alur bukti tetap berjalan melalui layanan yang sama.
- Navigasi menandai daerah yang sedang diperbarui sambil mempertahankan data yang sudah diterapkan. Laporan menampilkan cakupan dan tanggal yang diunduh, dengan tautan ke semua bagian. Sortir dan paginasi browser terpisah dari data PDF. Tema Sistem mengikuti skema warna perangkat dan disimpan pada profil.

## Commit lokal

| Tahap | Commit | Perubahan |
| --- | --- | --- |
| 01 | `462ef1c` | Audit dan baseline UX |
| 02 | `7411e6d` | Header, kartu, dan tata letak seluler |
| 03 | `29809a3` | Filter, preset WIB, dan URL |
| 04 | `ad1e993` | Model baca dan primitif grafik |
| 05 | `02f2544` | Hierarki dan grafik dashboard |
| 06 | `cd47aaa` | Ringkasan per peran |
| 07 | `9b16e79` | Pintasan dan cakupan harian |
| 08 | `72abde2` | Formulir, footer, dan pratinjau |
| 09 | `e6604e6` | Panel perhatian |
| 10 | `aa34db0` | Detail, kolom, dan paginasi |
| 11 | `d7cb9c2` | Umpan balik navigasi |
| 12 | `7d7f568` | Navigasi, tema, dan laporan |
| 13 | `77c3fe4` | Regresi responsif dan aksesibilitas |
| 14 | Commit berkas ini | Verifikasi akhir dan dokumentasi |

Laporan per tahap tersedia di [direktori operasional](operational).

## Verifikasi akhir

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run lint` | Lulus. Uji ulang sempat bertabrakan dengan pembuatan ulang `test-results` oleh Playwright, lalu lulus setelah Playwright selesai. |
| `npm run typecheck` | Lulus sebelum dan sesudah perubahan asersi E2E. |
| `npm test` | 26 lulus. |
| `npm run build` | Lulus di Next.js 16.4.6 Turbopack. Semua rute dan 12 berkas Poppins WOFF2 dihasilkan. |
| `npm run test:integration` | 33 lulus. |
| `npm run test:e2e -- --workers=1 --timeout=90000` | 23 lulus pada putaran lengkap. Satu tes menganggap kolom Detail ikut diurutkan. Asersi diperbaiki dan uji ulang semua varian tabel di empat peran lulus. Total 24 skenario terverifikasi. |
| `npm run docs:structure` | Lulus dan memperbarui `PROJECT_STRUCTURE.md`. |
| `npm run docs:structure -- --check` | Lulus. |

Pemeriksaan otomatis axe lulus untuk tema terang dan gelap. Tabel varian diuji pada Administrator, Pemilik, ABK, dan Reseller. Uji juga mencakup aktivasi dan reset, penjualan lunas, bukti, koreksi, dan unduhan PDF.

## Cakupan peninjauan dan batas lingkungan

- Pemeriksaan sumber dan integrasi mencakup isolasi peran dan reseller, pengukuran yang hilang, panen nol, pembatalan, kas eksak, koreksi bertanggal dan cakupan PDF.
- Chromium memeriksa lebar 320, 360, 375, 390, 430, 768, 1024, 1280 dan 1440 px, tema terang dan gelap, serta peramban dengan zona waktu Jakarta dan Los Angeles. Tangkapan layar dashboard berisi data di 390 dan 1440 px ditinjau secara visual. Uji interaksi memakai sentuhan emulasi, fokus keyboard, dan viewport rendah 320 × 520 untuk ruang isian.
- PostgreSQL 18 dijalankan di loopback pada basis data uji baru yang terpisah untuk integrasi dan browser. Bukti menggunakan penyedia tiruan dalam uji integrasi. Layanan ImageKit produksi dan keyboard virtual perangkat fisik berada di luar verifikasi lokal.
- Unduhan Google Fonts langsung mengalami kendala resolusi DNS. Build lokal memuat 12 berkas Poppins WOFF2 asli melalui cermin HTTP sementara di loopback. Konfigurasi `next/font/google` proyek tetap digunakan.
- Tidak ada migrasi baru atau perubahan data produksi. Tidak ada push atau deploy. Status Git yang sudah ada ketika pekerjaan dimulai tetap dipertahankan.

## Status Git

Status awal yang dipertahankan setelah tahap 14.

```text
 M AGENTS.md
 M tsconfig.json
?? MASTER_PROMPT.md
?? "Operational UX & Dashboard Enhancement.md"
?? codex/README.md
?? codex/context/BUSINESS_RULES.md
?? codex/context/DATABASE_DESIGN.md
?? codex/context/DEFINITION_OF_DONE.md
?? codex/context/INTEGRATIONS_AND_DEPLOYMENT.md
?? codex/context/MODULE_SPECIFICATIONS.md
?? codex/context/PROJECT_OVERVIEW.md
?? codex/context/SECURITY_AND_ACCESS.md
?? codex/context/TECH_STACK.md
?? codex/context/TEST_STRATEGY.md
?? codex/progress/HANDOFF_TEMPLATE.md
?? codex/progress/STAGE_REPORT_TEMPLATE.md
?? codex/prompts/
```
