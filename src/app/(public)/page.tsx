import Link from "next/link";
import { Grid, SearchForm } from "@/components/ui";
import { listRecipes } from "@/lib/data";

export const dynamic = "force-dynamic";

const CATALOG_HREF = "/resep";
const FEATURED_RECIPE_COUNT = 3;

export default async function Home() {
  const { items } = await listRecipes();
  const latestRecipes = items.slice(0, FEATURED_RECIPE_COUNT);

  return (
    <section aria-labelledby="home-heading">
      <h1
        id="home-heading"
        className="max-w-3xl font-serif text-[52px] leading-none font-extrabold lg:text-[72px]"
      >
        Mau masak apa hari ini?
      </h1>

      <div className="my-7">
        <SearchForm />
      </div>

      <div className="mb-5 flex items-end justify-between border-b border-forest pb-3">
        <h2 className="font-serif text-[26px] font-extrabold">Resep Terbaru</h2>
        <Link
          href={CATALOG_HREF}
          className="font-semibold underline hover:text-leaf"
        >
          Semua Resep
        </Link>
      </div>

      {latestRecipes.length > 0 ? (
        <Grid items={latestRecipes} />
      ) : (
        <p className="text-forest/80">Belum ada resep.</p>
      )}
    </section>
  );
}