# Architecture Document — ResepKita
**Versi:** 1.1 | **Tanggal:** 22 Desember 2026

## 1. Gaya arsitektur
ResepKita menggunakan **Modular Monolith**: satu aplikasi Next.js dengan modul domain terpisah. Arsitektur ini cukup untuk katalog publik dan satu admin, tanpa backend Express terpisah.

## 2. Stack
| Area | Teknologi | Tanggung jawab |
|---|---|---|
| Framework | Next.js App Router | Routing, rendering, server |
| UI | React | Komponen |
| Bahasa | TypeScript | Type safety |
| Styling | Tailwind CSS | UI responsif |
| Auth | Supabase Auth | Sesi admin |
| Database | Supabase PostgreSQL | Data aplikasi |
| Security | RLS | Pembatasan akses |
| SDK | Supabase JS | Integrasi Supabase |
| SSR | `@supabase/ssr` | Cookie/session |
| Migration | Supabase CLI + SQL | Versioning skema |

Tidak memakai Prisma atau Express pada baseline. Vite dapat dipakai untuk latihan/proyek terpisah, bukan runtime utama. IndexedDB/Dexie opsional untuk cache/offline di masa depan, bukan database utama.

## 3. Struktur direktori usulan
```text
resep-kita/
├── docs/
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   └── resep/[slug]/page.tsx
│   │   ├── admin/
│   │   │   ├── login/page.tsx
│   │   │   ├── page.tsx
│   │   │   ├── resep/
│   │   │   └── kategori/
│   │   ├── api/auth/
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/{ui,layout,recipes}/
│   ├── features/{auth,recipes,categories}/
│   ├── lib/{supabase,validation,utils}/
│   └── types/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── .env.example
└── package.json
```

## 4. Modul dan tanggung jawab
- **auth:** login password-only, logout, pemeriksaan sesi dan claim admin.
- **recipes:** list, search, filter, detail, create, update, delete.
- **categories:** CRUD kategori dan subkategori.
- **components:** komponen UI reusable; tidak menyimpan secret atau melakukan otorisasi sendiri.
- **lib/supabase:** client browser (hanya bila perlu) dan server client SSR.
- **validation:** schema dan validasi input server.

## 5. Routing
| Route | Akses | Fungsi |
|---|---|---|
| `/` | Publik | Homepage/katalog |
| `/resep/[slug]` | Publik | Detail resep |
| `/admin/login` | Publik | Form password-only |
| `/admin` | Admin | Dashboard |
| `/admin/resep` | Admin | Daftar resep |
| `/admin/resep/tambah` | Admin | Tambah resep |
| `/admin/resep/[id]/edit` | Admin | Edit resep |
| `/admin/kategori` | Admin | CRUD kategori |
| Logout action/endpoint | Admin | Akhiri sesi |

Semua route admin selain login wajib memeriksa sesi dan claim di server. Middleware dapat membantu redirect, tetapi tidak menggantikan pemeriksaan pada server action dan RLS.

## 6. Auth password-only
Form hanya meminta password. Server memakai `SUPABASE_ADMIN_EMAIL` (server-only) untuk sign-in Supabase Auth. Integrasi `@supabase/ssr` menangani cookie dan refresh session. Setelah sign-in, server memastikan claim `app_metadata.role` bernilai `admin`.

Contoh nama konfigurasi:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` atau publishable key sesuai konfigurasi proyek
- `SUPABASE_ADMIN_EMAIL` (server-only)
- `SUPABASE_SERVICE_ROLE_KEY` hanya bila diperlukan untuk provisioning/operasi tepercaya; jangan digunakan di browser.

Password aktual dikelola pada Supabase Auth. Mengubah variabel email bukan berarti mengubah password Auth. Buat satu user Auth melalui proses tepercaya dan tetapkan `app_metadata.role = admin` melalui Dashboard/proses server tepercaya. Jangan menerima role dari browser atau memakai `user_metadata` untuk otorisasi.

## 7. Data dan transaksi
Skema dikelola melalui Supabase CLI migrations. `recipes` adalah aggregate utama; `ingredients` dan `instructions` adalah child records. Penyimpanan resep beserta child records harus atomik melalui RPC/transaksi.

## 8. Deployment
Provider belum dipilih. Simpan secret di environment/secret manager, jangan commit `.env.local`, gunakan HTTPS, konfigurasi redirect/auth sesuai domain, dan jalankan migration secara terkontrol.

## 9. Testing minimum
- Unit: slug dan validasi resep.
- Integration: query, transaksi, foreign key.
- RLS: anonymous, authenticated non-admin, admin.
- Auth: password benar/salah, logout, sesi kedaluwarsa, rate limit.
- UI: pencarian, filter, pagination, form bahan/langkah, responsif.

## 10. Keputusan ditunda
Hosting, library form/validasi/testing, strategi rate limiting, cache, dan peningkatan pencarian.
