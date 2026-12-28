import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findRecipe } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await findRecipe((await params).slug);
  return r ? { title: r.title, description: r.description ?? undefined } : {};
}

export default async function Detail({ params }: Props) {
  const r = await findRecipe((await params).slug);
  if (!r) notFound();
  const kind = r.type === "food" ? "Makanan" : "Minuman";
  return (
    <article>
      <Link href="/resep" className="underline">
        ← Kembali ke daftar
      </Link>
      <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.08em] text-leaf">
        {[kind, r.categories?.name].filter(Boolean).join(" · ")}
      </p>
      <h1 className="font-serif text-[52px] font-extrabold leading-tight">
        {r.title}
      </h1>
      <p className="max-w-2xl text-lg">{r.description}</p>
      <div className="my-6 flex flex-wrap gap-3 border-y-2 border-forest py-4 font-semibold">
        <span className="rounded-full bg-lime px-4 py-2">
          Persiapan {r.preparation_time} menit
        </span>
        <span className="rounded-full bg-mint px-4 py-2">
          Memasak {r.cooking_time} menit
        </span>
      </div>
      <div className="grid items-start gap-7 lg:grid-cols-[1fr_2fr]">
        <section className="rounded-3xl bg-white p-6">
          <h2 className="mb-3 font-serif text-[26px] font-extrabold">Bahan</h2>
          <ul>
            {r.ingredients.map(({ id, name, amount }) => (
              <li
                key={id}
                className="flex justify-between gap-4 border-b border-mint py-2"
              >
                <span>{name}</span>
                <strong>{amount}</strong>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 font-serif text-[26px] font-extrabold">
            Langkah Pembuatan
          </h2>
          <ol className="list-decimal space-y-4 pl-6 text-lg marker:font-extrabold marker:text-leaf">
            {r.instructions.map((s) => (
              <li key={s.id}>{s.description}</li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  );
}