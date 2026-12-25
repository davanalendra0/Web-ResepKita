# Database ERD & Schema Design — ResepKita
**Versi:** 1.1 | **Tanggal:** 22 Desember 2026 | **Database:** Supabase PostgreSQL

## 1. Entitas
Empat tabel aplikasi: `recipes`, `ingredients`, `instructions`, `categories`. Supabase Auth mengelola identitas admin terpisah; tidak dibuat tabel password admin.

## 2. ERD
```mermaid
erDiagram
  CATEGORIES ||--o{ RECIPES : classifies
  CATEGORIES o|--o{ CATEGORIES : parent_of
  RECIPES ||--o{ INGREDIENTS : contains
  RECIPES ||--o{ INSTRUCTIONS : contains
  RECIPES {
    uuid id PK
    varchar title
    varchar slug UK
    text description
    recipe_type type
    uuid category_id FK
    integer preparation_time
    integer cooking_time
    timestamptz created_at
    timestamptz updated_at
  }
  INGREDIENTS {
    uuid id PK
    uuid recipe_id FK
    varchar name
    varchar amount
    integer sort_order
    timestamptz created_at
  }
  INSTRUCTIONS {
    uuid id PK
    uuid recipe_id FK
    text description
    integer sort_order
    timestamptz created_at
  }
  CATEGORIES {
    uuid id PK
    varchar name
    varchar slug UK
    uuid parent_id FK
    timestamptz created_at
    timestamptz updated_at
  }
```

## 3. Kolom
### `recipes`
| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | UUID | PK |
| `title` | VARCHAR(200) | NOT NULL |
| `slug` | VARCHAR(220) | NOT NULL, UNIQUE |
| `description` | TEXT | NULL |
| `type` | `recipe_type` | NOT NULL |
| `category_id` | UUID | FK, NULL |
| `preparation_time` | INTEGER | NOT NULL, default 0 |
| `cooking_time` | INTEGER | NOT NULL, default 0 |
| `created_at`, `updated_at` | TIMESTAMPTZ | NOT NULL |

### `ingredients`
| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | UUID | PK |
| `recipe_id` | UUID | FK, NOT NULL |
| `name` | VARCHAR(200) | NOT NULL |
| `amount` | VARCHAR(100) | NOT NULL |
| `sort_order` | INTEGER | NOT NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |

### `instructions`
| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | UUID | PK |
| `recipe_id` | UUID | FK, NOT NULL |
| `description` | TEXT | NOT NULL |
| `sort_order` | INTEGER | NOT NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL |

### `categories`
| Kolom | Tipe | Aturan |
|---|---|---|
| `id` | UUID | PK |
| `name` | VARCHAR(150) | NOT NULL |
| `slug` | VARCHAR(180) | NOT NULL, UNIQUE |
| `parent_id` | UUID | FK self-reference, NULL |
| `created_at`, `updated_at` | TIMESTAMPTZ | NOT NULL |

## 4. Enum dan constraint
```sql
CREATE TYPE recipe_type AS ENUM ('food', 'drink');

ALTER TABLE public.recipes
ADD CONSTRAINT recipes_drink_without_category
CHECK (type <> 'drink' OR category_id IS NULL);
```
Tambahkan CHECK `preparation_time >= 0`, `cooking_time >= 0`, dan `sort_order >= 0`. Terapkan unique slug serta unique `(recipe_id, sort_order)` pada bahan dan instruksi. Resep makanan boleh tanpa kategori; minuman wajib tanpa kategori.

## 5. Foreign key
- `recipes.category_id` → `categories.id`, `ON DELETE SET NULL`.
- `categories.parent_id` → `categories.id`, `ON DELETE SET NULL`.
- `ingredients.recipe_id` → `recipes.id`, `ON DELETE CASCADE`.
- `instructions.recipe_id` → `recipes.id`, `ON DELETE CASCADE`.

Hapus kategori tidak menghapus resep. Hapus kategori induk menjadikan subkategori sebagai root. Hapus resep menghapus bahan/langkahnya.

## 6. Index
- Unique `recipes.slug`.
- `recipes(created_at DESC)`, `recipes(type)`, `recipes(category_id)`.
- Unique `categories.slug`, `categories(parent_id)`.
- Unique `(recipe_id, sort_order)` untuk ingredients dan instructions.
Pencarian judul awal memakai `ILIKE`; pertimbangkan `pg_trgm`/GIN atau full-text bila diperlukan.

## 7. RLS dan hak akses
RLS wajib aktif pada keempat tabel.

| Operasi | Anonymous | Auth non-admin | Admin |
|---|---:|---:|---:|
| SELECT | Ya | Ya | Ya |
| INSERT | Tidak | Tidak | Ya |
| UPDATE | Tidak | Tidak | Ya |
| DELETE | Tidak | Tidak | Ya |

Claim admin berasal dari JWT `app_metadata`, bukan `user_metadata`:
```sql
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;
```
Contoh policy:
```sql
CREATE POLICY "Public can read recipes"
ON public.recipes FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Admin can insert recipes"
ON public.recipes FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update recipes"
ON public.recipes FOR UPDATE TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete recipes"
ON public.recipes FOR DELETE TO authenticated
USING (public.is_admin());
```
Buat policy setara untuk tabel lain. SQL ini rancangan awal, belum migration teruji; tinjau privilege function, policy, constraint, dan konfigurasi project sebelum production.

## 8. Auth admin
Satu user internal berada di Supabase Auth. Form website hanya meminta password; email internal disimpan di server. Claim `app_metadata.role = admin` hanya ditetapkan melalui provisioning tepercaya. Jangan menyimpan password plaintext pada tabel aplikasi dan jangan membuat endpoint publik untuk menetapkan role.

## 9. Transaksi dan catatan
Pembuatan/pembaruan resep beserta bahan dan langkah harus atomik melalui RPC PostgreSQL atau mekanisme transaksi setara. `updated_at` pada recipes/categories diperbarui melalui trigger. Gunakan migrations dan uji RLS pada tiga konteks: anonymous, authenticated non-admin, admin.
