# Persiapan deploy Vercel dengan Neon baru

## Lingkup dan status

Template env, dua berkas kerja lokal yang diabaikan Git, dan panduan deploy sudah disiapkan. Panduan mencakup koneksi pooled untuk Vercel dan koneksi direct untuk migrasi serta bootstrap. Prosedur memakai migrasi dan CLI dari versi aplikasi yang sudah ada.

## Pemeriksaan

| Pemeriksaan | Hasil |
|---|---|
| `node --env-file=… --env-file=… --import tsx scripts/migrate.ts --production` | Tiga migrasi terpasang pada PostgreSQL 18 lokal yang kosong. Pengulangan menghasilkan tiga entri migrasi. PostgreSQL memberi satu pemberitahuan pemendekan nama constraint pada migrasi awal. |
| `node --env-file=… --env-file=… --import tsx scripts/bootstrap-admin.ts --production --password-stdin` | `Administrator pertama berhasil dibuat.` Pengulangan ditolak dengan `Administrator pertama sudah dibuat.` |
| Role runtime PostgreSQL lokal | Bisa membaca satu Administrator aktif dan memiliki hak `INSERT`, `UPDATE`, dan `DELETE`. Role runtime tanpa izin `CREATE` di skema `public`. |
| Pemeriksaan env melalui Node dan Git | Nama variabel sesuai template. Secret Better Auth baru ada di berkas kerja, public key dan endpoint sesuai konfigurasi lokal, dan kolom kunci privat ImageKit kosong. Kedua berkas kerja berizin `0600` dan diabaikan Git. |

## Rilis produksi

Vercel Production, database Neon, dan pengaturan ImageKit produksi menunggu konfigurasi dan verifikasi manual. Langkahnya ada di [panduan rilis](../../RELEASE_RUNBOOK.md). Commit lokal berisi template tanpa rahasia dan pembaruan dokumentasi.
