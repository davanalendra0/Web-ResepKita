import { notFound } from "next/navigation";
import { getCategories } from "@/lib/data";
import { requireAdmin } from "@/lib/supabase-server";
import { RecipeForm } from "../../RecipeForm";

export default async function EditRecipe({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await requireAdmin();
  const { id } = await params;
  const { data: r } = await supabase
    .from("recipes")
    .select("*, ingredients(name, amount), instructions(description)")
    .eq("id", id)
    .order("sort_order", { referencedTable: "ingredients" })
    .order("sort_order", { referencedTable: "instructions" })
    .maybeSingle();
  if (!r) notFound();
  const initial = {
    title: r.title,
    slug: r.slug,
    description: r.description ?? "",
    type: r.type,
    category_id: r.category_id ?? "",
    prep: r.preparation_time,
    cook: r.cooking_time,
    ingredients: r.ingredients,
    steps: r.instructions.map((s: { description: string }) => s.description),
  };
  return (
    <>
      <h1 className="mb-5 font-serif text-4xl font-extrabold">Edit resep</h1>
      <RecipeForm
        id={id}
        initial={initial}
        categories={await getCategories()}
      />
    </>
  );
}