import Link from "next/link";
import { Grid, SearchForm } from "@/components/ui";
import { listRecipes } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { items } = await listRecipes({});
  return (
    <>
      <h1 className="max-w-3xl font-serif text-[52px] font-extrabold leading-none lg:text-[72px]">
        Mau masak apa hari ini?
      </h1>
      <div className="my-7">
        <SearchForm />
      </div>
      <div className="mb-5 flex items-end justify-between border-b border-forest pb-3">
        <h2 className="font-serif text-[26px] font-extrabold">Resep Terbaru</h2>
        <Link href="/resep" className="font-semibold underline hover:text-leaf">
          Semua Resep
        </Link>
      </div>
      {items.length ? (
        <Grid items={items.slice(0, 3)} />
      ) : (
        <p>Belum ada resep.</p>
      )}
    </>
  );
}