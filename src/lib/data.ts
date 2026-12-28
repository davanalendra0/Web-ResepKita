import { createClient } from "@supabase/supabase-js";

export type RecipeType = "food" | "drink";

export interface RecipeCategoryRef {
  name: string;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  type: RecipeType;
  preparation_time: number;
  cooking_time: number;
  categories: RecipeCategoryRef | null;
}

export interface IngredientItem {
  id: string;
  name: string;
  amount: string;
}

export interface InstructionItem {
  id: string;
  description: string;
}

export interface RecipeDetail extends Recipe {
  ingredients: IngredientItem[];
  instructions: InstructionItem[];
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  parent_id: string | null;
}

export interface ListRecipesParams {
  q?: string;
  jenis?: string;
  kategori?: string;
  page?: number;
}

export interface ListRecipesResult {
  items: Recipe[];
  pages: number;
  current: number;
}

export const PER_PAGE = 12;

const CARD_COLUMNS =
  "id, slug, title, description, type, preparation_time, cooking_time, categories(name)";
const DETAIL_COLUMNS = `${CARD_COLUMNS}, ingredients(id, name, amount), instructions(id, description)`;
const CATEGORY_COLUMNS = "id, slug, name, parent_id";

// Hanya untuk baca publik. Sesi admin (tahap 5) memakai @supabase/ssr.
function getPublicClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error(
      "Missing Supabase public environment variables: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
    );
  }

  return createClient(supabaseUrl, publishableKey);
}

function escapeLikePattern(value: string): string {
  return value.trim().replace(/[\\%_]/g, "\\$&");
}

function collectDescendantIds(categories: Category[], rootId: string): string[] {
  const visited = new Set<string>();
  const stack: string[] = [rootId];

  while (stack.length > 0) {
    const currentId = stack.pop();
    if (!currentId || visited.has(currentId)) continue;
    visited.add(currentId);

    for (const category of categories) {
      if (category.parent_id === currentId && !visited.has(category.id)) {
        stack.push(category.id);
      }
    }
  }

  return Array.from(visited);
}

function normalizeRecipeType(jenis: string): RecipeType | "" {
  return jenis === "food" || jenis === "drink" ? jenis : "";
}

function normalizeRecipeRow(row: Record<string, unknown>): Recipe {
  const rawCategory = row.categories;
  const category = Array.isArray(rawCategory)
    ? (rawCategory[0] as RecipeCategoryRef | undefined) ?? null
    : (rawCategory as RecipeCategoryRef | null | undefined) ?? null;

  return {
    id: String(row.id ?? ""),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    description: typeof row.description === "string" ? row.description : null,
    type: row.type === "drink" ? "drink" : "food",
    preparation_time: Number(row.preparation_time ?? 0),
    cooking_time: Number(row.cooking_time ?? 0),
    categories: category,
  };
}

export async function getCategories(): Promise<Category[]> {
  const client = getPublicClient();
  const { data, error } = await client
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .order("name");

  if (error) throw error;
  return (data ?? []) as Category[];
}

export async function listRecipes({
  q = "",
  jenis = "",
  kategori = "",
  page = 1,
}: ListRecipesParams = {}): Promise<ListRecipesResult> {
  const client = getPublicClient();
  const recipeType = normalizeRecipeType(jenis);
  const searchTerm = escapeLikePattern(q);

  let categoryIds: string[] | null = null;
  if (recipeType === "food" && kategori.trim()) {
    const allCategories = await getCategories();
    const rootCategory = allCategories.find((c) => c.slug === kategori.trim());
    categoryIds = rootCategory
      ? collectDescendantIds(allCategories, rootCategory.id)
      : [];
  }

  const buildFilteredQuery = (columns: string, head = false) => {
    let query = client.from("recipes").select(columns, { count: "exact", head });

    if (searchTerm) {
      query = query.ilike("title", `%${searchTerm}%`);
    }
    if (recipeType) {
      query = query.eq("type", recipeType);
    }
    if (categoryIds !== null) {
      if (categoryIds.length === 0) {
        return null;
      }
      query = query.in("category_id", categoryIds);
    }

    return query;
  };

  const countQuery = buildFilteredQuery("id", true);
  let totalCount = 0;

  if (countQuery) {
    const { count, error: countError } = await countQuery;
    if (countError) throw countError;
    totalCount = count ?? 0;
  }

  const pages = Math.max(1, Math.ceil(totalCount / PER_PAGE));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  const from = (current - 1) * PER_PAGE;
  const to = from + PER_PAGE - 1;

  const listQuery = buildFilteredQuery(CARD_COLUMNS);
  if (!listQuery) {
    return { items: [], pages, current };
  }

  const { data, error } = await listQuery
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, to);

  if (error) throw error;

  const items = (data ?? []).map((row) =>
    normalizeRecipeRow(row as unknown as Record<string, unknown>)
  );

  return { items, pages, current };
}

export async function findRecipe(slug: string): Promise<RecipeDetail | null> {
  const client = getPublicClient();
  const { data, error } = await client
    .from("recipes")
    .select(DETAIL_COLUMNS)
    .eq("slug", slug)
    .order("sort_order", { referencedTable: "ingredients" })
    .order("sort_order", { referencedTable: "instructions" })
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as Record<string, unknown>;
  const base = normalizeRecipeRow(row);

  return {
    ...base,
    ingredients: Array.isArray(row.ingredients)
      ? (row.ingredients as IngredientItem[])
      : [],
    instructions: Array.isArray(row.instructions)
      ? (row.instructions as InstructionItem[])
      : [],
  };
}