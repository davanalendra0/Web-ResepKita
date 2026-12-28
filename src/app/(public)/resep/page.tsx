import type { Metadata } from "next";
import Link from "next/link";
import { Grid, SearchForm } from "@/components/ui";
import { getCategories, listRecipes } from "@/lib/data";

export const metadata: Metadata = { title: "Semua Resep" };

type Params = Record<string, string | string[] | undefined>;

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full px-5 font-semibold ${active ? "bg-forest text-white" : "bg-mint"}`;

const href = (p: Record<string, string | number>) => {
  const s = new URLSearchParams(
    Object.entries(p)
      .filter(([, v]) => v)
      .map(([k, v]) => [k, String(v)]),
  );
  return `/resep?${s}`;
};

export default async function RecipesPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? sp[k] : "");
  const q = one("q"),
    jenis = one("jenis");
  const kategori = jenis === "food" ? one("kategori") : "";
  const [{ items, pages, current }, categories] = await Promise.all([
    listRecipes({ q, jenis, kategori, page: Number(one("page")) }),
    getCategories(),
  ]);

  return (
    <>
      <h1 className="mb-6 font-serif text-[52px] font-extrabold">
        Semua Resep
      </h1>
      <SearchForm key={q} q={q} hidden={{ jenis, kategori }} />
      <div className="mt-5 flex flex-wrap gap-3">
        {(
          [
            ["", "Semua"],
            ["food", "Makanan"],
            ["drink", "Minuman"],
          ] as const
        ).map(([v, label]) => (
          <Link
            key={v}
            href={href({ q, jenis: v })}
            aria-current={jenis === v ? "true" : undefined}
            className={chip(jenis === v)}
          >
            {label}
          </Link>
        ))}
      </div>
      {jenis === "food" && (
        <div className="mt-3 flex flex-wrap gap-3">
          {[{ slug: "", name: "Semua kategori" }, ...categories].map((c) => (
            <Link
              key={c.slug}
              href={href({ q, jenis, kategori: c.slug })}
              aria-current={kategori === c.slug ? "true" : undefined}
              className={chip(kategori === c.slug)}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}
      <div className="mt-8">
        {items.length ? (
          <Grid items={items} />
        ) : (
          <p>Resep tidak ditemukan. Coba kata kunci lain atau hapus filter.</p>
        )}
      </div>
      {pages > 1 && (
        <nav
          aria-label="Halaman"
          className="mt-8 flex flex-wrap justify-center gap-3"
        >
          {current > 1 && (
            <Link
              href={href({ q, jenis, kategori, page: current - 1 })}
              className={chip(false)}
            >
              Sebelumnya
            </Link>
          )}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={href({ q, jenis, kategori, page: n })}
              className={chip(n === current)}
            >
              {n}
            </Link>
          ))}
          {current < pages && (
            <Link
              href={href({ q, jenis, kategori, page: current + 1 })}
              className={chip(false)}
            >
              Berikutnya
            </Link>
          )}
        </nav>
      )}
    </>
  );
}