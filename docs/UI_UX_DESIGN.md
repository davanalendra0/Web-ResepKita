# UI/UX Design Document — ResepKita
**Versi:** 1.1 | **Tanggal:** 22 Desember 2026

> Dokumen ini merangkum keputusan UI/UX proyek yang tersedia. Detail mockup, ukuran komponen, dan aset final dapat diselaraskan dengan desain visual terpisah yang telah dibuat.

## 1. Prinsip desain
Sederhana, mudah dibaca, hangat, nyaman, modern, dan responsif. Arah visual menggabungkan minimalis modern, warm & cozy, serta modern colorful.

## 2. Identitas visual
Nama ResepKita masih sementara.

Palet awal:
| Peran | Nama | Hex |
|---|---|---|
| Latar utama | Cream | `#F8F6F0` |
| Aksen lembut | Beige | `#D9C7A8` |
| Teks/aksen gelap | Brown | `#754C38` |
| Aksen utama | Orange | `#E88B55` |

Pastikan kontras teks memadai. Gunakan sans-serif yang mudah dibaca dengan hierarki heading, judul resep, body, dan metadata yang jelas.

## 3. Navigasi dan halaman
### Homepage `/`
Homepage minimalis dengan header/navigasi, pengantar singkat, pencarian, filter, daftar resep terbaru, dan pagination/tautan katalog.

### Katalog
Menampilkan pencarian judul, filter jenis, filter kategori makanan (bila relevan), daftar resep, dan pagination. Kartu resep tanpa gambar; dapat menampilkan judul, ringkasan, jenis, dan waktu.

### Detail `/resep/{slug}`
Urutan konten: breadcrumb/kembali, judul, deskripsi, jenis dan informasi waktu, daftar bahan + takaran, lalu langkah bernomor. Tidak menampilkan foto, jumlah porsi, tingkat kesulitan, penulis, atau tanggal publikasi.

### Area admin
Halaman login, dashboard, daftar resep, tambah/edit resep, dan pengelolaan kategori/subkategori.

## 4. Pencarian dan filter
- Pencarian hanya berdasarkan judul.
- Eksekusi saat Enter atau tombol cari, bukan otomatis saat mengetik.
- Filter jenis: Makanan/Minuman.
- Filter kategori hanya tersedia untuk Makanan.
- Saat jenis menjadi Minuman, filter kategori disembunyikan dan nilainya direset.
- Query, filter, dan pagination dapat dikombinasikan.
- Perubahan query/filter mengembalikan pagination ke halaman pertama.
- Tampilkan empty state bila tidak ada hasil.

## 5. Detail resep
- Waktu persiapan dan memasak ditampilkan ringkas.
- Bahan ditampilkan sebagai item terpisah dengan nama dan takaran, sesuai urutan.
- Langkah ditampilkan sebagai daftar bernomor sesuai urutan.
- Layout menjaga lebar baca dan jarak antarbagian.

## 6. UI admin
### Login password-only
- Tombol Login membuka halaman login.
- Hanya satu input password; tidak ada kolom email.
- Sediakan tampil/sembunyikan password bila sesuai.
- Tampilkan loading saat submit dan cegah submit berulang.
- Error autentikasi bersifat generik.
- Berhasil login mengarahkan ke dashboard.
- Jangan simpan password di local storage atau log.

### Form resep
Field: judul, slug, deskripsi, jenis, kategori khusus makanan, waktu persiapan, waktu memasak, bahan, dan langkah.
- Bahan memiliki input nama dan takaran per baris.
- Langkah berupa input teks per item.
- Admin dapat menambah, menghapus, dan mengurutkan bahan/langkah.
- Saat jenis menjadi Minuman, kategori dikosongkan dan kontrol kategori disembunyikan.
- Validasi ditampilkan dekat field terkait.
- Tidak ada Draft; simpan berhasil langsung membuat resep publik.
- Tindakan hapus dapat meminta konfirmasi.

### Kategori
Tampilkan struktur parent-child. Admin dapat tambah, edit, hapus. Sebelum menghapus, jelaskan bahwa resep tetap ada tetapi kategorinya dilepas. Hapus parent membuat subkategori menjadi kategori utama.

## 7. Responsif
**Ponsel:** navigasi ringkas, satu kolom, kontrol mudah disentuh, bahan/langkah mudah dibaca.  
**Tablet:** manfaatkan ruang horizontal; form dapat memakai dua kolom untuk field yang cocok.  
**Desktop:** lebar baca nyaman, daftar dapat berupa grid, area admin dapat memakai sidebar.  
Breakpoint final mengikuti Tailwind dan hasil pengujian.

## 8. State UI
Rancang loading/skeleton, empty state, no-results, error state, success feedback, tombol submit loading/disabled, 404, sesi admin kedaluwarsa/unauthorized, dan error login generik.

## 9. Aksesibilitas
Setiap input memiliki label; navigasi keyboard dan focus state terlihat; kontras memadai; pesan error tidak hanya dibedakan dengan warna; heading semantik; bahan dan langkah memakai struktur HTML yang sesuai.

## 10. SEO
Metadata title/description per resep, slug stabil, halaman publik dapat diindeks, halaman admin/login tidak diindeks. Canonical URL dapat ditambahkan setelah domain ditetapkan.

## 11. Di luar cakupan
Upload foto/video, rating, komentar, favorit pengunjung, akun publik, multi-bahasa, dan dashboard analitik kompleks.
