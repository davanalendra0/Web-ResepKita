import { getCategories } from "@/lib/data";
import { requireAdmin } from "@/lib/supabase-server";
import { RecipeForm } from "../RecipeForm";

export default async function NewRecipe() {
  await requireAdmin();
  const empty = {
    title: "",
    slug: "",
    description: "",
    type: "food" as const,
    category_id: "",
    prep: 0,
    cook: 0,
    ingredients: [{ name: "", amount: "" }],
    steps: [""],
  };
  return (
    <>
      <h1 className="mb-5 font-serif text-4xl font-extrabold">Tambah resep</h1>
      <RecipeForm
        id={null}
        initial={empty}
        categories={await getCategories()}
      />
    </>
  );
}