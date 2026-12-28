import Link from "next/link";
import type { Recipe } from "@/lib/data";

const CATALOG_HREF = "/resep";

interface RecipeCardProps {
  recipe: Recipe;
}

interface GridProps {
  items: Recipe[];
}

interface SearchFormProps {
  q?: string;
  hidden?: Record<string, string | undefined>;
}

const getRecipeBadge = (recipe: Recipe): string =>
  recipe.categories?.name ?? (recipe.type === "food" ? "Makanan" : "Minuman");

const getTotalMinutes = (recipe: Recipe): number =>
  Math.max(0, recipe.preparation_time) + Math.max(0, recipe.cooking_time);

export function RecipeCard({ recipe }: RecipeCardProps) {
  const badge = getRecipeBadge(recipe);
  const totalMinutes = getTotalMinutes(recipe);
  const accentClass = recipe.type === "drink" ? "bg-lime" : "bg-mint";

  return (
    <Link
      href={`${CATALOG_HREF}/${recipe.slug}`}
      className="block rounded-3xl bg-white p-3 hover:shadow-lg motion-safe:transition-shadow"
    >
      <div
        aria-hidden="true"
        className={`h-32 rounded-2xl ${accentClass}`}
      />
      <p className="mt-3 text-xs font-extrabold tracking-[0.08em] text-leaf uppercase">
        {badge}
      </p>
      <h3 className="font-serif text-[22px] leading-tight font-extrabold">
        {recipe.title}
      </h3>
      <p className="mt-2 text-sm text-forest/80">{totalMinutes} menit</p>
    </Link>
  );
}

export function Grid({ items }: GridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((recipe) => (
        <RecipeCard key={recipe.id ?? recipe.slug} recipe={recipe} />
      ))}
    </div>
  );
}

export function SearchForm({ q, hidden = {} }: SearchFormProps) {
  const hiddenEntries = Object.entries(hidden).filter(
    (entry): entry is [string, string] => Boolean(entry[1])
  );

  return (
    <form
      action={CATALOG_HREF}
      method="get"
      role="search"
      className="flex max-w-xl rounded-full border-2 border-forest bg-white p-1"
    >
      {hiddenEntries.map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <input
        type="search"
        name="q"
        defaultValue={q}
        aria-label="Cari judul resep"
        placeholder="Cari resep…"
        className="min-w-0 flex-1 rounded-full px-4 text-forest placeholder:text-forest/50"
      />
      <button
        type="submit"
        className="inline-flex min-h-11 items-center rounded-full bg-lime px-6 font-extrabold text-forest hover:shadow-md motion-safe:transition-shadow"
      >
        Cari
      </button>
    </form>
  );
}