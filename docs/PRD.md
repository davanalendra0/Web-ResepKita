# Product Requirements Document (PRD) — ResepKita
**Versi:** 1.2 | **Tanggal:** 22 Desember 2026 | **Bahasa:** Indonesia

## 1. Ringkasan
ResepKita adalah website katalog resep makanan dan minuman. Pengunjung dapat membaca, mencari, dan memfilter resep tanpa akun. Admin mengelola resep dan kategori melalui area admin yang dilindungi satu password bersama.

## 2. Tujuan
- Menyediakan katalog resep yang mudah dijelajahi.
- Memudahkan pencarian berdasarkan judul dan filter jenis/kategori.
- Memungkinkan admin mengelola resep dan kategori.
- Memastikan hanya admin dapat mengubah data.
- Menyediakan fondasi yang aman, responsif, dan SEO-friendly.

## 3. Pengguna dan hak akses
**Pengunjung:** tidak perlu login; dapat membaca daftar/detail resep, mencari dan memfilter; tidak dapat mengubah data.

**Admin:** login melalui tombol Login dengan satu kolom password. Password ditetapkan sejak awal dan tidak dapat diubah melalui website. Password benar membuat sesi admin; password salah ditolak. Admin dapat CRUD resep dan kategori/subkategori. Tidak ada registrasi publik atau role bertingkat.

**Model autentikasi:** menggunakan satu identitas internal Supabase Auth. Email identitas disimpan di konfigurasi server dan tidak ditampilkan di UI. Server menggunakan email internal tersebut bersama password yang dikirim dari form untuk autentikasi. Sesi dikelola melalui Supabase SSR/cookie. Identitas admin diberi `app_metadata.role = admin` melalui provisioning tepercaya. Password dikelola di Supabase Auth, bukan dibandingkan di browser atau disimpan plaintext pada tabel aplikasi.

## 4. Ruang lingkup fitur
### Katalog dan detail
- Daftar resep terbaru lebih dahulu (`created_at DESC`).
- Detail resep menggunakan URL `/resep/{slug}`.
- Pagination; rekomendasi awal 12 item per halaman.
- Responsif untuk ponsel, tablet, dan desktop.

### Pencarian dan filter
- Pencarian berdasarkan judul, dijalankan setelah Enter/tombol submit, bukan setiap karakter.
- Filter jenis Makanan/Minuman.
- Filter kategori hanya berlaku untuk makanan.
- Pencarian, filter, dan pagination dapat dikombinasikan.

### Pengelolaan resep
Field: judul, slug, deskripsi, jenis, kategori (khusus makanan), waktu persiapan, waktu memasak, bahan terstruktur (nama + takaran), dan langkah terstruktur/berurutan.
- Tidak ada Draft; resep langsung tampil publik setelah berhasil disimpan.
- Admin dapat membuat, mengedit, dan menghapus resep.
- Tidak ada foto, jumlah porsi, tingkat kesulitan, penulis, atau tanggal publikasi yang ditampilkan.

### Pengelolaan kategori
- Admin dapat CRUD kategori dan subkategori makanan.
- Struktur kategori bersifat dinamis dan hierarkis.
- Resep makanan boleh tanpa kategori; resep minuman wajib tanpa kategori.
- Hapus kategori: resep tetap ada, `category_id` menjadi NULL.
- Hapus kategori induk: subkategori tetap ada dan `parent_id` menjadi NULL.

## 5. Aturan bisnis
1. Jenis resep hanya `food` atau `drink`.
2. Resep memiliki maksimal satu kategori.
3. Minuman tidak boleh memiliki kategori.
4. Resep memiliki banyak bahan dan banyak langkah dengan urutan eksplisit.
5. Hapus resep menghapus bahan/langkah terkait (cascade).
6. Slug harus unik.
7. Waktu disimpan sebagai menit non-negatif.
8. `created_at` digunakan untuk pengurutan walau tidak ditampilkan.

## 6. Kebutuhan non-fungsional
- RLS aktif di semua tabel aplikasi.
- Operasi tulis hanya untuk admin; pemeriksaan server dan database sama-sama wajib.
- Email admin internal hanya tersedia di server; password tidak dicatat di log.
- Service-role key tidak boleh terekspos ke browser.
- Login dilindungi rate limiting dan error generik.
- Pagination dilakukan pada database/server.
- SEO dasar per halaman dan resep.
- UI Bahasa Indonesia, responsif, dan aksesibel.

## 7. Di luar cakupan v1
Akun pengunjung, registrasi admin, multi-admin/role bertingkat, komentar, rating, favorit, upload media, draft/approval, multi-bahasa, aplikasi native, dan mode offline.

## 8. Kriteria penerimaan
- Pengunjung dapat membaca tanpa login.
- Pencarian judul berjalan saat submit; filter dan pagination berfungsi.
- Resep terbaru tampil lebih dahulu.
- UI login hanya meminta password.
- Password salah tidak membuat sesi admin.
- Hanya admin dapat CRUD, termasuk ketika request langsung dikirim ke database/API.
- Resep minuman tidak dapat disimpan dengan kategori.
- Penghapusan kategori tidak menghapus resep.
- Bahan/langkah tersimpan sesuai urutan.

## 9. Keputusan terbuka
Nama ResepKita masih sementara. Provider deployment, domain, branding final, batas validasi rinci, dan kebutuhan pencarian lanjutan belum diputuskan. Pencarian awal dapat memakai `ILIKE`; evaluasi full-text/trigram bila diperlukan.
