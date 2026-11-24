# Audit UX operasional Kandang Pagi

Baseline `ac10cd6` di `main`. Lingkungan uji memakai PostgreSQL 18 loopback yang baru dimigrasikan, fixture sintetis, dan Chromium.

| Rute atau komponen | Perilaku awal dan peran | Sasaran verifikasi |
| --- | --- | --- |
| Dashboard | Sekitar 17 metrik pada cakupan penuh, satu tren populasi CSS. Administrator dan Pemilik melihat kas seluruh farm. ABK melihat metrik operasional. | Grafik bersumber dari data efektif per hari, urutan berdasarkan peran, akses kas diperiksa di server. |
| Populasi | Kandang, Kelompok, Mutasi dan Riwayat berbagi filter tanggal dan cakupan. Pemeriksaan izin dan rekonstruksi populasi di layanan. | Pertahankan cakupan kompatibel saat berpindah tab. Mutasi langsung dari pintasan yang sah. |
| Pakan | Sidebar memisahkan Stok, Aktivitas, Jenis. Stok memiliki riwayat sisa dan penyesuaian. Administrator mencatat pembelian, ABK mencatat distribusi dan sisa. | Posisi stok memakai tanggal snapshot. Distribusi dan sisa terukur tetap terpisah. |
| Produksi Telur | Panen, sortir, stok, penjualan dan koreksi memakai proyeksi stok bertanggal. Penjualan berbayar khusus Administrator. | Grafik membedakan panen nol dari hari tanpa observasi. Pintasan memakai formulir resmi. |
| Kesehatan | Kejadian, vaksin dan karantina memiliki aksi operator. Status vaksin diturunkan dari jadwal dan pelaksanaan. | Panel perhatian menautkan jadwal yang relevan. |
| Keuangan | Administrator dapat mengubah kas, bukti dan koreksi. Pemilik baca saja, ABK memakai alur permintaan tersendiri. Riwayat memuat tabel independen. | Pertahankan namespace pencarian dan paginasi serta ekspor nominal eksak. |
| Reseller | Beranda Reseller terpisah. Stok, masuk, penjualan, keuangan dan satuan memakai ruang kerja dari sesi. | Ringkasan dan pintasan tenant sendiri. Larang data farm atau tenant lain. |
| Laporan | Filter tinggi, tombol unduh di header. Tabel laporan mengurutkan data secara independen dari PDF. | Nyatakan cakupan PDF yang diterapkan, tambahkan navigasi bagian. |
| Pengaturan | Profil bagi setiap peran. Akun dan audit khusus Administrator. Tema terang/gelap tersimpan pada profil. | Pertahankan siklus akun, tambahkan pilihan Sistem yang kompatibel. |
| Masuk, akses, 404, galat dan loading | Halaman publik memakai bingkai merek dan kontrol kata sandi. Skeleton workspace bersifat generik. | Pertahankan fokus dan aksesibilitas, sesuaikan kerangka muat dengan geometri konten. |
| Komponen bersama | Header menumpuk ikon. Banyak ringkasan satu kolom di ponsel. Pemilih mode sudah ada. Filter tampil penuh dan tab membuang parameter. Dialog gulir memuat tombol di bagian akhir. Paginasi ledger 12 dan menu aksi bisa berubah antarhalaman. | Ringkas header/toolbar, pertahankan filter yang kompatibel, footer tetap terlihat, kolom aksi stabil dan ukuran halaman terbatas. |

## Hasil sesudah implementasi

- Dashboard menampilkan tren populasi, produksi, HDP, FCR, konsumsi dan kas berdasarkan data bertanggal. Rincian stok menampilkan kategori termasuk telur belum disortir. Cakupan kelompok dan hak akses mengatur grafik yang tersedia.
- Pencatatan cepat membuka formulir asli. Cakupan hari ini menghitung pengamatan efektif, termasuk observasi panen nol butir. Panel perhatian farm menampilkan kondisi bersumber data dan tidak tersedia di ruang kerja reseller.
- Toolbar, tabel, formulir, tema Sistem, dan cakupan PDF diperiksa melalui alur browser. Filter dan paginasi memiliki pengujian scope terpisah. Tangkapan layar Chromium untuk dashboard 390 px gelap dan 1440 px terang ditinjau. Teks tanggal dan sumbu disesuaikan dari hasil tinjauan.
- Rincian tahap dan hasil suite tersedia pada [laporan akhir](reports/OPERATIONAL_UX_ENHANCEMENT_REPORT.md).
