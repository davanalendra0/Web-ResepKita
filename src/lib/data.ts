import { createClient } from "@supabase/supabase-js";

export type Recipe = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  type: "food" | "drink";
  preparation_time: number;
  cooking_time: number;
  categories: { name: string } | null;
};
type Detail = Recipe & {
  ingredients: { id: string; name: string; amount: string }[];
  instructions: { id: string; description: string }[];
};
export type Category = {
  id: string;
  slug: string;
  name: string;
  parent_id: string | null;
};

export const PER_PAGE = 12;
const CARD =
  "id, slug, title, description, type, preparation_time, cooking_time, categories(name)";

// Hanya untuk baca publik. Sesi admin (tahap 5) memakai @supabase/ssr.
const db = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await db()
    .from("categories")
    .select("id, slug, name, parent_id")
    .order("name");
  if (error) throw error;
  return data;
}

function withChildren(all: Category[], id: string): string[] {
  return [
    id,
    ...all
      .filter((c) => c.parent_id === id)
      .flatMap((c) => withChildren(all, c.id)),
  ];
}

export async function listRecipes({
  q = "",
  jenis = "",
  kategori = "",
  page = 1,
}) {
  let ids: string[] | null = null;
  if (jenis === "food" && kategori) {
    const all = await getCategories();
    const root = all.find((c) => c.slug === kategori);
    ids = root ? withChildren(all, root.id) : [];
  }
  const filtered = (columns: string, head = false) => {
    let query = db().from("recipes").select(columns, { count: "exact", head });
    const term = q.trim().replace(/[\\%_]/g, "\\$&");
    if (term) query = query.ilike("title", `%${term}%`);
    if (jenis === "food" || jenis === "drink") query = query.eq("type", jenis);
    if (ids) query = query.in("category_id", ids);
    return query;
  };

  const total = await filtered("id", true);
  if (total.error) throw total.error;
  const pages = Math.max(1, Math.ceil((total.count ?? 0) / PER_PAGE));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  const from = (current - 1) * PER_PAGE;
  const { data, error } = await filtered(CARD)
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + PER_PAGE - 1);
  if (error) throw error;
  return { items: data as unknown as Recipe[], pages, current };
}

export async function findRecipe(slug: string) {
  const { data, error } = await db()
    .from("recipes")
    .select(
      `${CARD}, ingredients(id, name, amount), instructions(id, description)`,
    )
    .eq("slug", slug)
    .order("sort_order", { referencedTable: "ingredients" })
    .order("sort_order", { referencedTable: "instructions" })
    .maybeSingle();
  if (error) throw error;
  return data as unknown as Detail | null;
}