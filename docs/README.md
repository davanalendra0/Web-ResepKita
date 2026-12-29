# ResepKita

> **Katalog resep makanan dan minuman. Baca bebas, kelola terpusat.**

ResepKita adalah aplikasi web katalog resep makanan dan minuman berbasis *modular monolith* dengan Next.js App Router dan Supabase. Pengunjung dapat menjelajah, mencari, dan memfilter resep tanpa akun, sementara admin mengelola resep serta kategori hierarkis melalui area admin berautentikasi *password-only*.

## Daftar Isi

- [Fitur](#fitur)
- [Halaman](#halaman)
- [Aturan Utama](#aturan-utama)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)

## Fitur

- **Katalog & detail resep**: daftar resep terurut dari yang terbaru (`created_at DESC`), pagination, serta halaman detail `/resep/[slug]` tanpa foto, porsi, tingkat kesulitan, penulis, atau tanggal publikasi.
- **Pencarian & filter kombinasi**: pencarian judul saat submit/Enter (bukan per karakter), filter jenis (`food`/`drink`), dan filter kategori khusus makanan (otomatis tersembunyi dan tereset saat memilih minuman).
- **Manajemen resep (admin)**: tambah, edit, dan hapus resep beserta bahan terstruktur (nama + takaran) dan langkah bernomor secara atomik; langsung publik tanpa mode draft.
- **Kategori & subkategori**: struktur *parent-child* dengan perilaku `ON DELETE SET NULL` agar resep tetap ada saat kategori dihapus dan subkategori naik menjadi kategori utama saat induknya dihapus.
- **Login *password-only***: satu kolom password di UI, email admin internal di sisi server, sesi SSR via cookie, serta validasi klaim `app_metadata.role = admin`.
- **Keamanan berlapis**: Row Level Security (RLS) aktif pada seluruh tabel PostgreSQL, otorisasi di server action/route handler, dan *error* autentikasi generik.
- **Responsif & SEO dasar**: tata letak adaptif untuk ponsel, tablet, dan desktop, metadata per resep, serta proteksi indeks untuk halaman admin/login.

## Halaman

| Route | Akses | Fungsi |
|---|---|---|
| `/` | Publik | Homepage dan katalog resep |
| `/resep/[slug]` | Publik | Detail resep |
| `/admin/login` | Publik | Login admin (*password-only*) |
| `/admin` | Admin | Dashboard |
| `/admin/resep` | Admin | Daftar resep |
| `/admin/resep/tambah` | Admin | Tambah resep |
| `/admin/resep/[id]/edit` | Admin | Edit resep |
| `/admin/kategori` | Admin | CRUD kategori dan subkategori |

## Aturan Utama

- Jenis resep hanya `food` atau `drink`; minuman wajib tanpa kategori (`category_id IS NULL`).
- Satu resep memiliki maksimal satu kategori, slug unik, dan waktu persiapan/memasak non-negatif (menit).
- Menghapus resep melakukan *cascade* ke bahan dan langkah terkait.
- Penyimpanan resep beserta bahan dan langkah harus berjalan dalam satu transaksi (RPC PostgreSQL atau mekanisme setara).

## Tech Stack

| Bagian | Teknologi |
|---|---|
| Framework | Next.js App Router, React, TypeScript |
| Styling | Tailwind CSS |
| Autentikasi | Supabase Auth, `@supabase/ssr` |
| Database | Supabase PostgreSQL, RLS |
| Client & Tooling | Supabase JS, Supabase CLI + SQL migrations |

## Getting Started

### Prasyarat

- Node.js LTS
- npm
- Proyek Supabase

### Instalasi

```bash
git clone <repository-url>
cd resep-kita
npm install
```
