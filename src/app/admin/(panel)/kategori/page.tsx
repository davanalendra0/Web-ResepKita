import { getCategories, type Category } from "@/lib/data";
import { requireAdmin } from "@/lib/supabase-server";
import { deleteCategory, saveCategory } from "./actions";

const input = "min-h-11 w-full rounded-full border border-forest bg-white px-4";
const messages: Record<string, string> = {
  "23505": "Slug sudah dipakai. Ganti slug.",
  P0001: "Induk tersebut membentuk lingkaran.",
  isian: "Nama atau slug tidak valid.",
};

function Form({ all, c }: { all: Category[]; c?: Category }) {
  return (
    <form action={saveCategory} className="mt-3 grid gap-3">
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <label>
        Nama
        <input
          name="name"
          defaultValue={c?.name}
          required
          maxLength={150}
          className={input}
        />
      </label>
      <label>
        Slug (opsional)
        <input
          name="slug"
          defaultValue={c?.slug}
          maxLength={180}
          className={input}
        />
      </label>
      <label>
        Induk
        <select
          name="parent_id"
          defaultValue={c?.parent_id ?? ""}
          className={input}
        >
          <option value="">Tanpa induk</option>
          {all
            .filter((o) => o.id !== c?.id)
            .map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
        </select>
      </label>
      <button className="min-h-11 rounded-full bg-lime font-extrabold">
        Simpan
      </button>
    </form>
  );
}

export default async function Categories({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { error } = await searchParams;
  const all = await getCategories();
  return (
    <>
      <h1 className="mb-5 font-serif text-4xl font-extrabold">Kategori</h1>
      {error && (
        <p role="alert" className="mb-4 text-danger">
          {messages[error] ?? "Gagal menyimpan. Coba lagi."}
        </p>
      )}
      <ul className="space-y-3">
        {all.map((c) => (
          <li key={c.id} className="rounded-3xl bg-white p-5">
            <strong>{c.name}</strong>
            {c.parent_id && (
              <span className="text-sm">
                {" "}
                · di bawah {all.find((p) => p.id === c.parent_id)?.name}
              </span>
            )}
            <details>
              <summary className="min-h-11 cursor-pointer py-2 underline">
                Edit
              </summary>
              <Form all={all} c={c} />
            </details>
            <details>
              <summary className="min-h-11 cursor-pointer py-2 text-danger underline">
                Hapus
              </summary>
              <p>
                Resep tetap ada tanpa kategori. Subkategori menjadi kategori
                utama.
              </p>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={c.id} />
                <button className="mt-2 min-h-11 rounded-full bg-danger px-6 text-white">
                  Ya, hapus
                </button>
              </form>
            </details>
          </li>
        ))}
      </ul>
      <section className="mt-8 rounded-3xl bg-white p-6">
        <h2 className="font-serif text-2xl font-extrabold">Tambah kategori</h2>
        <Form all={all} />
      </section>
    </>
  );
}