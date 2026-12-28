"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase-server";

export type Input = {
  title: string;
  slug: string;
  description: string;
  type: "food" | "drink";
  category_id: string;
  prep: number;
  cook: number;
  ingredients: { name: string; amount: string }[];
  steps: string[];
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const minutes = (n: number) => Number.isInteger(n) && n >= 0 && n <= 100000;

export async function saveRecipe(id: string | null, d: Input): Promise<string> {
  const supabase = await requireAdmin();
  const p = {
    ...d,
    title: d.title.trim(),
    slug: slugify(d.slug || d.title),
    category_id: d.type === "food" ? d.category_id : "",
    ingredients: d.ingredients
      .map((i) => ({ name: i.name.trim(), amount: i.amount.trim() }))
      .filter((i) => i.name || i.amount),
    steps: d.steps.map((s) => s.trim()).filter(Boolean),
  };
  if (!p.title || p.title.length > 200 || !p.slug || p.slug.length > 220)
    return "Judul atau slug tidak valid.";
  if (!minutes(p.prep) || !minutes(p.cook))
    return "Waktu harus berupa menit, minimal 0.";
  if (
    !p.ingredients.length ||
    p.ingredients.some(
      (i) =>
        !i.name || !i.amount || i.name.length > 200 || i.amount.length > 100,
    )
  )
    return "Isi nama dan takaran setiap bahan.";
  if (!p.steps.length) return "Isi minimal satu langkah.";
  const { error } = await supabase.rpc("save_recipe", { p_id: id, p });
  if (error)
    return error.code === "23505"
      ? "Slug sudah dipakai. Ganti slug."
      : "Gagal menyimpan. Coba lagi.";
  redirect("/admin/resep");
}

export async function deleteRecipe(form: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("recipes")
    .delete()
    .eq("id", String(form.get("id")));
  if (error) throw error;
  redirect("/admin/resep");
}