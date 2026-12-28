import type { Metadata } from "next";
import Link from "next/link";
import { Grid, SearchForm } from "@/components/ui";
import { getCategories, listRecipes, type RecipeType } from "@/lib/data";

export const metadata: Metadata = { title: "Semua Resep" };

export const dynamic = "force-dynamic";

type SearchParamValue = string | string[] | undefined;
type SearchParams = Record<string, SearchParamValue>;

interface RecipesPageProps {
  searchParams: Promise<SearchParams>;
}

interface FilterOption {
  value: string;
  label: string;
}

const CATALOG_PATH = "/resep";

const TYPE_OPTIONS: FilterOption[] = [
  { value: "", label: "Semua" },
  { value: "food", label: "Makanan" },
  { value: "drink", label: "Minuman" },
];

const getChipClass = (active: boolean): string =>
  `inline-flex min-h-11 items-center rounded-full px-5 font-semibold ${
    active ? "bg-forest text-white" : "bg-mint hover:bg-mint/80"
  }`;

const buildCatalogHref = (
  params: Record<string, string | number | undefined>
): string => {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, String(value));
  }

  const query = search.toString();
  return query ? `${CATALOG_PATH}?${query}` : CATALOG_PATH;
};

const getSingleParam = (params: SearchParams, key: string): string => {
  const value = params[key];
  return typeof value === "string" ? value.trim() : "";
};

const parsePageParam = (value: string): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1;
};

const normalizeType = (value: string): RecipeType | "" =>
  value === "food" || value === "drink" ? value : "";

export default async function RecipesPage({ searchParams }: RecipesPageProps) {
  const resolvedParams = await searchParams;
  const q = getSingleParam(resolvedParams, "q");
  const jenis = normalizeType(getSingleParam(resolvedParams, "jenis"));
  const kategori =
    jenis === "food" ? getSingleParam(resolvedParams, "kategori") : "";
  const requestedPage = parsePageParam(getSingleParam(resolvedParams, "page"));

  const [{ items, pages, current }, categories] = await Promise.all([
    listRecipes({
      q,
      jenis,
      kategori,
      page: requestedPage,
    }),
    getCategories(),
  ]);

  const categoryOptions: FilterOption[] = [
    { value: "", label: "Semua kategori" },
    ...categories.map((category) => ({
      value: category.slug,
      label: category.name,
    })),
  ];

  const pageNumbers = Array.from({ length: pages }, (_, index) => index + 1);

  return (
    <section aria-labelledby="recipes-heading">
      <h1
        id="recipes-heading"
        className="mb-6 font-serif text-[52px] font-extrabold"
      >
        Semua Resep
      </h1>

      <SearchForm key={q} q={q} hidden={{ jenis, kategori }} />

      <div
        role="group"
        aria-label="Filter jenis resep"
        className="mt-5 flex flex-wrap gap-3"
      >
        {TYPE_OPTIONS.map((option) => {
          const isActive = jenis === option.value;
          return (
            <Link
              key={option.value || "all"}
              href={buildCatalogHref({ q, jenis: option.value })}
              aria-current={isActive ? "true" : undefined}
              className={getChipClass(isActive)}
            >
              {option.label}
            </Link>
          );
        })}
      </div>

      {jenis === "food" && (
        <div
          role="group"
          aria-label="Filter kategori makanan"
          className="mt-3 flex flex-wrap gap-3"
        >
          {categoryOptions.map((option) => {
            const isActive = kategori === option.value;
            return (
              <Link
                key={option.value || "all-categories"}
                href={buildCatalogHref({
                  q,
                  jenis,
                  kategori: option.value,
                })}
                aria-current={isActive ? "true" : undefined}
                className={getChipClass(isActive)}
              >
                {option.label}
              </Link>
            );
          })}
        </div>
      )}

      <div className="mt-8">
        {items.length > 0 ? (
          <Grid items={items} />
        ) : (
          <p className="text-forest/80">
            Resep tidak ditemukan. Coba kata kunci lain atau hapus filter.
          </p>
        )}
      </div>

      {pages > 1 && (
        <nav
          aria-label="Halaman"
          className="mt-8 flex flex-wrap justify-center gap-3"
        >
          {current > 1 && (
            <Link
              href={buildCatalogHref({
                q,
                jenis,
                kategori,
                page: current - 1,
              })}
              className={getChipClass(false)}
            >
              Sebelumnya
            </Link>
          )}

          {pageNumbers.map((pageNumber) => {
            const isCurrent = pageNumber === current;
            return (
              <Link
                key={pageNumber}
                href={buildCatalogHref({
                  q,
                  jenis,
                  kategori,
                  page: pageNumber,
                })}
                aria-current={isCurrent ? "page" : undefined}
                className={getChipClass(isCurrent)}
              >
                {pageNumber}
              </Link>
            );
          })}

          {current < pages && (
            <Link
              href={buildCatalogHref({
                q,
                jenis,
                kategori,
                page: current + 1,
              })}
              className={getChipClass(false)}
            >
              Berikutnya
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}