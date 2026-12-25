import Link from "next/link";
import { categoryName, type Recipe } from "@/lib/data";

interface RecipeCardProps {
  recipe: Recipe;
}

interface GridProps {
  items: Recipe[];
}

interface SearchFormProps {
  q?: string;
  hidden?: Record<string, string>;
}

const formatTotalMinutes = (recipe: Recipe): number =>
  Math.max(0, recipe.prep) + Math.max(0, recipe.cook);

export function RecipeCard({ recipe }: RecipeCardProps) {
  const badgeLabel =
    categoryName(recipe.category) ??
    (recipe.type === "food" ? "Makanan" : "Minuman");
  const bannerTone = recipe.type === "drink" ? "bg-lime" : "bg-mint";

  return (
    <Link
      href={`/resep/${recipe.slug}`}
      className="block rounded-3xl bg-white p-3 hover:shadow-lg motion-safe:transition-shadow"
    >
      <div
        aria-hidden
        className={`h-32 rounded-2xl ${bannerTone}`}
      />
      <p className="mt-3 text-xs font-extrabold tracking-[0.08em] text-leaf uppercase">
        {badgeLabel}
      </p>
      <h3 className="font-serif text-[22px] leading-tight font-extrabold">
        {recipe.title}
      </h3>
      <p className="mt-2 text-sm">{formatTotalMinutes(recipe)} menit</p>
    </Link>
  );
}

export function Grid({ items }: GridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((recipe) => (
        <RecipeCard key={recipe.slug} recipe={recipe} />
      ))}
    </div>
  );
}

export function SearchForm({ q, hidden = {} }: SearchFormProps) {
  const hiddenEntries = Object.entries(hidden).filter(([, value]) =>
    Boolean(value)
  );

  return (
    <form
      action="/resep"
      role="search"
      className="flex max-w-xl rounded-full border-2 border-forest bg-white p-1"
    >
      {hiddenEntries.map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <input
        name="q"
        defaultValue={q}
        aria-label="Cari judul resep"
        placeholder="Cari resep…"
        className="min-w-0 flex-1 rounded-full px-4"
      />
      <button
        type="submit"
        className="min-h-11 rounded-full bg-lime px-6 font-extrabold"
      >
        Cari
      </button>
    </form>
  );
}