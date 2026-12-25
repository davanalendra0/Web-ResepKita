# System Design Document — ResepKita
**Versi:** 1.1 | **Tanggal:** 22 Desember 2026

## 1. Gambaran sistem
Next.js menjadi aplikasi web sekaligus lapisan server. Supabase menyediakan Auth dan PostgreSQL. Pengunjung dapat membaca data; operasi tulis hanya untuk admin.

```text
Browser (publik / admin)
        |
        v
Next.js App Router
  - Server Components
  - Server Actions / Route Handlers
  - Validasi + otorisasi server
  - Supabase SSR client
        |
        v
Supabase
  - Auth (identitas dan sesi admin)
  - PostgreSQL (4 tabel aplikasi)
  - RLS (otorisasi database)
```

## 2. Komponen
**Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS. Server Components untuk halaman berbasis data; Client Components hanya untuk interaksi browser seperti form dinamis dan kontrol filter.

**Server layer:** Server Actions/Route Handlers untuk login, logout, dan mutasi. Validasi input dan otorisasi dilakukan di server. Gunakan Supabase SSR agar sesi/cookie ditangani dengan benar.

**Supabase Auth:** satu identitas admin internal. Email disimpan sebagai konfigurasi server dan tidak ditampilkan di UI. Form hanya meminta password. Server menggunakan email internal + password untuk sign-in. Claim `app_metadata.role = admin` diberikan melalui proses tepercaya.

**PostgreSQL:** tabel `recipes`, `ingredients`, `instructions`, `categories`.

**RLS:** aktif pada seluruh tabel. SELECT untuk anon dan authenticated; INSERT/UPDATE/DELETE hanya admin.

## 3. Alur sistem
### Pengunjung membuka katalog
1. Browser meminta halaman katalog.
2. Next.js mengambil data dari Supabase.
3. Query menerapkan kata kunci, filter, pagination, dan urutan `created_at DESC`.
4. Halaman dirender untuk pengunjung.

### Pengunjung membuka detail
1. Browser membuka `/resep/{slug}`.
2. Server mencari resep berdasarkan slug.
3. Server mengambil bahan dan langkah terkait.
4. Jika tidak ditemukan, tampilkan 404.

### Admin login password-only
1. Admin membuka halaman login.
2. UI menampilkan satu input password.
3. Password dikirim melalui HTTPS ke server.
4. Server membaca email admin internal dari konfigurasi server.
5. Server menjalankan sign-in Supabase Auth melalui integrasi SSR.
6. Server memverifikasi sesi dan claim admin.
7. Jika valid, arahkan ke dashboard; jika gagal, tampilkan error generik.
8. Terapkan rate limiting. Jangan log password/token.

### Admin mengelola resep
1. Server memvalidasi sesi dan claim admin.
2. Server memvalidasi field dan aturan jenis/kategori.
3. Simpan resep beserta bahan dan langkah secara atomik.
4. Revalidate cache/path terkait.
5. RLS menjadi lapisan perlindungan database tambahan.

### Penghapusan kategori
`recipes.category_id` memakai `ON DELETE SET NULL`, sehingga resep tetap ada. `categories.parent_id` juga memakai `ON DELETE SET NULL`, sehingga subkategori menjadi kategori tingkat atas.

## 4. Model data
- `categories` memiliki relasi self-reference untuk parent-child.
- Satu kategori dapat dipakai banyak resep.
- Satu resep memiliki banyak `ingredients` dan `instructions`.
- Resep minuman tidak memiliki kategori.
- Hapus resep melakukan cascade ke bahan dan langkah.

## 5. Validasi dan transaksi
Validasi server/database mencakup judul, slug unik, jenis enum, waktu non-negatif, kategori valid, serta urutan bahan/langkah. Resep beserta child records harus disimpan dalam satu transaksi: seluruh operasi berhasil atau seluruhnya rollback. Gunakan RPC PostgreSQL atau mekanisme transaksi setara.

## 6. Keamanan
- Tidak ada registrasi admin publik.
- Email internal hanya ada di server.
- Password dikirim melalui HTTPS, tidak disimpan plaintext, dan tidak dicatat.
- Terapkan rate limiting/backoff dan pesan error login generik.
- Periksa otorisasi di setiap Server Action/Route Handler.
- RLS melindungi semua tabel aplikasi.
- Jangan mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke browser.
- Uji akses sebagai anonymous, authenticated non-admin, dan admin.
- Cookie sesi harus dikelola melalui integrasi SSR yang aman.

## 7. Kinerja dan SEO
Gunakan pagination database-side, index untuk slug/jenis/kategori/timestamp, metadata per resep, URL slug stabil, dan strategi revalidation setelah mutasi. `ILIKE` dapat menjadi pencarian awal.

## 8. Operasional
Gunakan SQL migrations, pisahkan environment development/production bila memungkinkan, siapkan backup, dan jangan mencatat secret. Hosting, rate limiting spesifik platform, serta strategi cache final ditetapkan saat implementasi.
