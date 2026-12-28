import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findRecipe } from "@/lib/data";

export const dynamic = "force-dynamic";

const CATALOG_HREF = "/resep";

interface RecipeDetailParams {
  slug: string;
}

interface RecipeDetailPageProps {
  params: Promise<RecipeDetailParams>;
}

type RecipeDetail = NonNullable<Awaited<ReturnType<typeof findRecipe>>>;

const getRecipeKindLabel = (recipe: RecipeDetail): string =>
  recipe.type === "food" ? "Makanan" : "Minuman";

const formatMetaLine = (recipe: RecipeDetail): string =>
  [getRecipeKindLabel(recipe), recipe.categories?.name]
    .filter((part): part is string => Boolean(part))
    .join(" · ");

export async function generateMetadata({
  params,
}: RecipeDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await findRecipe(slug);

  if (!recipe) {
    return {};
  }

  return {
    title: recipe.title,
    description: recipe.description ?? undefined,
  };
}

export default async function RecipeDetailPage({
  params,
}: RecipeDetailPageProps) {
  const { slug } = await params;
  const recipe = await findRecipe(slug);

  if (!recipe) {
    notFound();
  }

  const metaLine = formatMetaLine(recipe);
  const prepMinutes = Math.max(0, recipe.preparation_time);
  const cookMinutes = Math.max(0, recipe.cooking_time);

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

      {recipe.description && (
        <p className="max-w-2xl text-lg text-forest/90">
          {recipe.description}
        </p>
      )}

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
            {recipe.ingredients.map((ingredient) => (
              <li
                key={ingredient.id}
                className="flex justify-between gap-4 border-b border-mint py-2 last:border-b-0"
              >
                <span>{ingredient.name}</span>
                <strong className="shrink-0">{ingredient.amount}</strong>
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
            {recipe.instructions.map((step) => (
              <li key={step.id}>{step.description}</li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  );
}