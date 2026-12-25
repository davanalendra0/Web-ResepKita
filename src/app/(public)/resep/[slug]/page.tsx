import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryName, findRecipe, type Recipe } from "@/lib/data";

const CATALOG_HREF = "/resep";

interface RecipeDetailParams {
  slug: string;
}

interface RecipeDetailPageProps {
  params: Promise<RecipeDetailParams>;
}

const getRecipeKindLabel = (recipe: Recipe): string =>
  recipe.type === "food" ? "Makanan" : "Minuman";

const formatMetaLine = (recipe: Recipe): string => {
  const parts = [
    getRecipeKindLabel(recipe),
    categoryName(recipe.category),
  ].filter((part): part is string => Boolean(part));

  return parts.join(" · ");
};

export async function generateMetadata({
  params,
}: RecipeDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const recipe = findRecipe(slug);

  if (!recipe) {
    return {};
  }

  return {
    title: recipe.title,
    description: recipe.description,
  };
}

export default async function RecipeDetailPage({
  params,
}: RecipeDetailPageProps) {
  const { slug } = await params;
  const recipe = findRecipe(slug);

  if (!recipe) {
    notFound();
  }

  const metaLine = formatMetaLine(recipe);
  const prepMinutes = Math.max(0, recipe.prep);
  const cookMinutes = Math.max(0, recipe.cook);

  return (
    <article aria-labelledby="recipe-title">
      <Link
        href={CATALOG_HREF}
        className="inline-flex min-h-11 items-center underline hover:text-leaf"
      >
        ← Kembali ke daftar
      </Link>

      <p className="mt-4 text-xs font-extrabold tracking-[0.08em] text-leaf uppercase">
        {metaLine}
      </p>

      <h1
        id="recipe-title"
        className="font-serif text-[52px] leading-tight font-extrabold"
      >
        {recipe.title}
      </h1>

      <p className="max-w-2xl text-lg text-forest/90">{recipe.description}</p>

      <div className="my-6 flex flex-wrap gap-3 border-y-2 border-forest py-4 font-semibold">
        <span className="rounded-full bg-lime px-4 py-2">
          Persiapan {prepMinutes} menit
        </span>
        <span className="rounded-full bg-mint px-4 py-2">
          Memasak {cookMinutes} menit
        </span>
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-[1fr_2fr]">
        <section
          aria-labelledby="ingredients-heading"
          className="rounded-3xl bg-white p-6"
        >
          <h2
            id="ingredients-heading"
            className="mb-3 font-serif text-[26px] font-extrabold"
          >
            Bahan
          </h2>
          <ul>
            {recipe.ingredients.map(([name, amount], index) => (
              <li
                key={`${name}-${index}`}
                className="flex justify-between gap-4 border-b border-mint py-2 last:border-b-0"
              >
                <span>{name}</span>
                <strong className="shrink-0">{amount}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="steps-heading">
          <h2
            id="steps-heading"
            className="mb-3 font-serif text-[26px] font-extrabold"
          >
            Langkah Pembuatan
          </h2>
          <ol className="list-decimal space-y-4 pl-6 text-lg marker:font-extrabold marker:text-leaf">
            {recipe.steps.map((step, index) => (
              <li key={`${index}-${step}`}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  );
}