import Link from "next/link";
import { listRecipes } from "@/lib/data";
import { requireAdmin } from "@/lib/supabase-server";
import { deleteRecipe } from "./actions";

export default async function Recipes({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdmin();
  const { q = "", page } = await searchParams;
  const { items, pages, current } = await listRecipes({
    q,
    page: Number(page),
  });
  return (
    <>
      <h1 className="mb-5 font-serif text-4xl font-extrabold">Resep</h1>
      <Link
        href="/admin/resep/tambah"
        className="inline-flex min-h-11 items-center rounded-full bg-lime px-6 font-extrabold"
      >
        Tambah resep
      </Link>
      <form className="my-4 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          aria-label="Cari judul"
          className="min-h-11 flex-1 rounded-full border border-forest bg-white px-4"
        />
        <button className="min-h-11 rounded-full bg-mint px-5 font-semibold">
          Cari
        </button>
      </form>
      {!items.length && <p>Belum ada resep.</p>}
      <ul className="space-y-3">
        {items.map((r) => (
          <li key={r.id} className="rounded-3xl bg-white p-5">
            <strong>{r.title}</strong>
            <p className="text-sm">
              {r.type === "food" ? "Makanan" : "Minuman"}
              {r.categories && ` · ${r.categories.name}`}
            </p>
            <Link
              href={`/admin/resep/${r.id}/edit`}
              className="inline-block py-2 underline"
            >
              Edit
            </Link>
            <details>
              <summary className="min-h-11 cursor-pointer py-2 text-danger underline">
                Hapus
              </summary>
              <form action={deleteRecipe}>
                <input type="hidden" name="id" value={r.id} />
                <button className="min-h-11 rounded-full bg-danger px-6 text-white">
                  Ya, hapus
                </button>
              </form>
            </details>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="Halaman" className="mt-5 flex gap-5">
          {current > 1 && (
            <Link href={{ query: { q, page: current - 1 } }}>Sebelumnya</Link>
          )}
          <span>
            {current} / {pages}
          </span>
          {current < pages && (
            <Link href={{ query: { q, page: current + 1 } }}>Berikutnya</Link>
          )}
        </nav>
      )}
    </>
  );
}