// Data contoh. Diganti query Supabase di tahap 4.
export type RecipeType = "food" | "drink";

export type Ingredient = [name: string, amount: string];

export type Recipe = {
  slug: string;
  title: string;
  description: string;
  type: RecipeType;
  category?: string;
  prep: number;
  cook: number;
  createdAt: string;
  ingredients: Ingredient[];
  steps: string[];
};

export type Category = {
  slug: string;
  name: string;
  parent?: string;
};

export type RecipeQuery = {
  q?: string;
  jenis?: string;
  kategori?: string;
  page?: number;
};

export type RecipeListResult = {
  items: Recipe[];
  pages: number;
  current: number;
};

export const PER_PAGE = 12;

export const categories: Category[] = [
  { slug: "hidangan-utama", name: "Hidangan Utama" },
  { slug: "nasi", name: "Nasi", parent: "hidangan-utama" },
  { slug: "camilan", name: "Camilan" },
];

const recipes: Recipe[] = [
  {
    slug: "nasi-goreng-kampung",
    title: "Nasi Goreng Kampung",
    description: "Nasi goreng gurih dengan bumbu ulek.",
    type: "food",
    category: "nasi",
    prep: 10,
    cook: 10,
    createdAt: "2026-12-20",
    ingredients: [
      ["Nasi putih dingin", "2 piring"],
      ["Bawang merah", "4 butir"],
      ["Telur", "2 butir"],
      ["Kecap manis", "1 sdm"],
    ],
    steps: [
      "Haluskan bawang.",
      "Tumis bumbu hingga harum, lalu orak-arik telur.",
      "Masukkan nasi dan kecap, aduk rata.",
    ],
  },
  {
    slug: "es-teh-serai",
    title: "Es Teh Serai",
    description: "Teh dingin wangi serai.",
    type: "drink",
    prep: 5,
    cook: 10,
    createdAt: "2026-12-18",
    ingredients: [
      ["Air", "500 ml"],
      ["Serai", "2 batang"],
      ["Teh celup", "2 kantong"],
    ],
    steps: [
      "Rebus air bersama serai.",
      "Seduh teh, lalu dinginkan.",
      "Sajikan dengan es.",
    ],
  },
  {
    slug: "pisang-goreng",
    title: "Pisang Goreng",
    description: "Renyah di luar, lembut di dalam.",
    type: "food",
    category: "camilan",
    prep: 10,
    cook: 15,
    createdAt: "2026-12-15",
    ingredients: [
      ["Pisang kepok", "6 buah"],
      ["Tepung terigu", "150 g"],
      ["Air", "180 ml"],
    ],
    steps: [
      "Campur tepung dan air.",
      "Celupkan pisang ke adonan.",
      "Goreng hingga keemasan.",
    ],
  },
  {
    slug: "soto-ayam",
    title: "Soto Ayam",
    description: "Kuah kuning hangat dengan suwiran ayam.",
    type: "food",
    category: "hidangan-utama",
    prep: 20,
    cook: 45,
    createdAt: "2026-12-12",
    ingredients: [
      ["Ayam", "500 g"],
      ["Kunyit", "3 cm"],
      ["Air", "1,5 liter"],
    ],
    steps: [
      "Rebus ayam hingga empuk.",
      "Tumis bumbu dan masukkan ke kuah.",
      "Suwir ayam, lalu sajikan.",
    ],
  },
];

const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
const recipeBySlug = new Map(recipes.map((r) => [r.slug, r]));

export const categoryName = (slug?: string): string | undefined =>
  slug ? categoryBySlug.get(slug)?.name : undefined;

export const findRecipe = (slug: string): Recipe | undefined =>
  recipeBySlug.get(slug);

function collectCategorySlugs(rootSlug: string): Set<string> {
  const result = new Set<string>();
  const stack = [rootSlug];

  while (stack.length > 0) {
    const current = stack.pop()!;
    if (result.has(current)) continue;
    result.add(current);

    for (const category of categories) {
      if (category.parent === current && !result.has(category.slug)) {
        stack.push(category.slug);
      }
    }
  }

  return result;
}

export function listRecipes({
  q = "",
  jenis = "",
  kategori = "",
  page = 1,
}: RecipeQuery = {}): RecipeListResult {
  const keyword = q.trim().toLowerCase();
  const normalizedType =
    jenis === "food" || jenis === "drink" ? jenis : undefined;
  const allowedCategories =
    normalizedType === "food" && kategori
      ? collectCategorySlugs(kategori)
      : undefined;

  const found = recipes
    .filter((recipe) => {
      if (keyword && !recipe.title.toLowerCase().includes(keyword)) {
        return false;
      }
      if (normalizedType && recipe.type !== normalizedType) {
        return false;
      }
      if (
        allowedCategories &&
        (!recipe.category || !allowedCategories.has(recipe.category))
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const safePage = Number.isFinite(page) ? Math.floor(page) : 1;
  const current = Math.min(Math.max(1, safePage), pages);
  const start = (current - 1) * PER_PAGE;

  return {
    items: found.slice(start, start + PER_PAGE),
    pages,
    current,
  };
}