# Panduan rilis dan pemulihan Kandang Pagi

## 1. Siapkan Neon produksi

1. Buat proyek Neon khusus produksi. Catat branch, nama database (misalnya `neondb`), dan rentang pemulihannya. Database boleh kosong. Migrasi di langkah 3 akan membuat tabelnya.
2. Di Neon, buka **Connect** dan pilih branch produksi, database, serta role pemilik (misalnya `neondb_owner`). Matikan **Connection pooling** untuk mendapat URL **direct**. Simpan URL ini untuk migrasi dan bootstrap melalui terminal. Pertahankan parameter TLS dari Neon. [Dokumentasi koneksi Neon](https://neon.com/docs/connect/connect-from-any-app)
3. Buat role runtime dengan akses baca/tulis di skema `public`. Setelah memasang Neon CLI dan masuk dengan `neon login`, ganti ID proyek, branch, dan nama database pada contoh berikut. Simpan kredensial yang diberikan secara privat. [Instalasi Neon CLI](https://neon.com/docs/cli/install), [perintah pembuatan role](https://neon.com/docs/cli/roles#neon-roles-create)

```bash
neon roles create --project-id ID_PROYEK --branch main --database neondb --schema public --name kandang_runtime --access read_write
```

4. Kembali ke **Connect**, pilih `kandang_runtime` pada branch dan database yang sama, lalu aktifkan **Connection pooling**. URL **pooled** untuk Vercel memiliki `-pooler` pada hostname. [Dokumentasi connection pooling Neon](https://neon.com/docs/connect/connection-pooling)

## 2. Isi environment Production Vercel

Gunakan `.env.vercel.local` sebagai berkas kerja privat. Jika berkas ini belum ada, buat dari [`.env.vercel.example`](../.env.vercel.example). Git mengabaikan berkas kerja tersebut.

```bash
(umask 077; set -C; cat .env.vercel.example > .env.vercel.local)
```

Isi `BETTER_AUTH_SECRET` dengan nilai acak baru minimal 32 karakter. Jika kolom itu masih kosong, hasilkan secret dengan `openssl rand -hex 32` di terminal privat dan simpan di berkas kerja. Untuk `BETTER_AUTH_URL`, gunakan asal HTTPS Production yang stabil, misalnya `https://nama-proyek-anda.vercel.app`, tanpa path. Pada impor pertama, gunakan perkiraan domain dari nama proyek lalu cek domain yang diberikan di **Settings → Domains** setelah deploy. [Dokumentasi domain Vercel](https://vercel.com/docs/domains/working-with-domains)

| Variabel | Nilai yang dimasukkan ke Vercel |
|---|---|
| `DATABASE_URL` | URL **pooled** Neon untuk `kandang_runtime`. Pilih tipe **Secret**. |
| `BETTER_AUTH_SECRET` | Secret baru untuk Production. Pilih tipe **Secret**. |
| `BETTER_AUTH_URL` | Asal HTTPS Production yang stabil. |
| `IMAGEKIT_PRIVATE_KEY` | Nilai yang sama dengan `.env.local`. Masukkan langsung di dashboard Vercel sebagai **Secret**. |
| `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` | Public key yang sama dengan `.env.local`. |
| `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT` | Endpoint HTTPS yang sama dengan `.env.local`. |
| `IMAGEKIT_RECEIPT_FOLDER` | `/kandang-pagi/production/receipts` agar bukti produksi tersimpan di folder tersendiri. |

Saat mengimpor repositori di Vercel, pilih **Next.js**, `npm ci` untuk instalasi dan `npm run build` untuk build. Masukkan variabel pada tabel di bagian **Environment Variables** untuk **Production**. Pada proyek yang sudah ada, buka **Settings → Environment Variables**. Pilih **Node.js 22.x** di **Settings → Build and Deployment** ketika pengaturan proyek tersedia. Jika memakai Preview, siapkan database dan secret tersendiri. [Pengaturan proyek Vercel](https://vercel.com/docs/project-configuration/project-settings), [Environment Variables Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables), [tipe Secret Vercel](https://vercel.com/changelog/environment-variables-now-use-config-and-secret-types)

## 3. Migrasikan database dan buat Administrator pertama

Di root repository, gunakan Node.js 22 dan jalankan `npm ci`. Tinjau SQL di `db/migrations/` dan periksa titik pemulihan Neon sebelum migrasi. Isi berkas privat `.env.neon-production.local` dengan konfigurasi berikut. Gunakan nama dan email Administrator yang akan masuk pertama kali.

```dotenv
DATABASE_TARGET=production
DATABASE_URL="URL_DIRECT_NEON_ROLE_PEMILIK"
BOOTSTRAP_ADMIN_EMAIL=admin@example.com
BOOTSTRAP_ADMIN_NAME="Administrator Kandang Pagi"
```

Jalankan perintah berikut dari terminal baru tanpa variabel database atau autentikasi yang sudah diekspor. Node memuat URL **direct** dari berkas kedua dan konfigurasi Better Auth dari `.env.vercel.local`. Jalankan bootstrap setelah melihat `Migrasi selesai.` Masukkan kata sandi saat diminta. Bootstrap membuat satu Administrator aktif dan menolak pembuatan kedua. Selesaikan langkah ini sebelum menekan **Deploy** di Vercel. [Referensi konfigurasi Node.js](https://nodejs.org/api/cli.html#--env-fileconfig), [integrasi Better Auth](https://better-auth.com/docs/integrations/next)

```bash
node --env-file=.env.vercel.local --env-file=.env.neon-production.local --import tsx scripts/migrate.ts --production
node --env-file=.env.vercel.local --env-file=.env.neon-production.local --import tsx scripts/bootstrap-admin.ts --production
```

Simpan `DATABASE_TARGET`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_NAME` dan URL **direct** hanya untuk terminal rilis. Di Vercel, cukup gunakan variabel pada tabel. Jalankan migrasi secara manual di setiap rilis yang membawa perubahan skema. Masukkan data operasional awal melalui aplikasi setelah masuk.

## 4. Deploy dan periksa hasil

Setelah migrasi dan bootstrap berhasil, deploy dari dashboard Vercel. Jika domain final berbeda dari perkiraan, ubah `BETTER_AUTH_URL` di **Production** dan redeploy sebelum mencoba masuk. Buka aplikasi melalui domain Production yang sama dengan konfigurasi tersebut. [Dokumentasi variabel Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables)

Periksa kebijakan akses ImageKit untuk permintaan tanpa tanda tangan, termasuk transformasi bernama. Rute aplikasi memeriksa peran dan menyajikan foto secara privat dengan tanda tangan server yang berlaku 120 detik. Verifikasi dengan media uji privat dan bersihkan artefaknya. [Panduan keamanan ImageKit](https://imagekit.io/docs/media-delivery-basic-security)

## Pemeriksaan manual sesudah penerapan

- Buka halaman Masuk dari URL Production. Pastikan cookie sesi diberi Secure dan pendaftaran publik ditolak. Masuk sebagai Administrator yang di-bootstrap. Buat akun melalui Pengaturan, salin tautan aktivasi, dan bagikan secara pribadi sesudah memeriksa identitas penerima.
- Periksa akses pemilik yang hanya membaca, ABK tanpa akses keuangan, dan satu akun reseller dengan ruang terpisah. Uji pembatalan atau reset akun uji pada lingkungan pra-rilis. Gunakan catatan operasional nyata pada produksi.
- Periksa Poppins dan pilihan tema. Buka laporan dengan periode singkat, cocokkan ringkasan HTML dengan PDF, lalu lihat foto bukti dari akun berwenang jika fitur dikonfigurasi.
- Dokumentasikan ID migrasi, versi aplikasi, waktu, dan hasil pemeriksaan. Jangan menyalin URL aktivasi/reset, URL bertanda tangan, atau rahasia ke tiket dan log.

## Cadangan dan pemulihan

Sebelum migrasi, pastikan Neon menyediakan titik pemulihan. Simpan dump skema/data yang dienkripsi, dengan nama bertanggal dan akses terbatas. Gunakan layanan PostgreSQL lokal yang dikonfigurasi privat melalui `pg_service.conf` dan `PGPASSFILE`, sehingga argumen CLI tidak memuat kata sandi. Uji pemulihan ke basis data baru yang terisolasi.

```bash
PGSERVICE=kandang_produksi pg_dump --format=custom --file=kandang-backup.dump
PGSERVICE=kandang_restore_test pg_restore --exit-on-error --no-owner --no-privileges --dbname=kandang_restore_test kandang-backup.dump
```

Periksa tabel, jumlah transaksi, dan buku migrasi pada hasil uji. Pemulihan operasional perlu memasangkan kembali referensi berkas bukti dengan aset ImageKit. Cadangkan media secara privat sesuai kebijakan retensi. [Cadangan dan pemulihan Neon](https://neon.com/docs/postgres/backup-restore/backups)

## Penanganan gangguan

- **Migrasi gagal**. Hentikan penerapan aplikasi baru, periksa skema dan tabel migrasi, lalu evaluasi SQL pada salinan basis data. Pulihkan ke branch pemulihan bila perlu. Jalankan rollback aplikasi hanya setelah memastikan kompatibilitas skema dengan versi sebelumnya.
- **Rahasia atau sesi bocor**. Ganti kredensial terdampak, cabut sesi dan tautan yang masih berlaku, periksa audit dan lakukan pemeriksaan akses ulang. Jika rahasia ImageKit berubah, periksa akses tanda tangan dan pemulihan unggahan.
- **Unggahan tertunda**. Administrator dapat menjalankan pemeriksaan unggahan dari Keuangan → Riwayat dan koreksi. Sistem membersihkan reservasi yang berumur lebih dari lima menit. Catat kegagalan berulang dan periksa akses ImageKit.
- **Saldo operasional salah**. Temukan kejadian dan sumber transaksi di riwayat. Gunakan permintaan koreksi atau pembalik yang disetujui. Periksa posisi stok dan kas pada tanggal asli dan tanggal sesudahnya.
