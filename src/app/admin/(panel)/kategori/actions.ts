"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase-server";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function done(code?: string): never {
  redirect(
    code === undefined
      ? "/admin/kategori"
      : `/admin/kategori?error=${code || "lain"}`,
  );
}

export async function saveCategory(form: FormData) {
  const supabase = await requireAdmin();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const id = get("id");
  const name = get("name");
  const slug = slugify(get("slug") || name);
  if (!name || name.length > 150 || !slug || slug.length > 180) done("isian");
  const row = { name, slug, parent_id: get("parent_id") || null };
  const { error } = id
    ? await supabase.from("categories").update(row).eq("id", id)
    : await supabase.from("categories").insert(row);
  done(error?.code);
}

export async function deleteCategory(form: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", String(form.get("id")));
  done(error?.code);
}