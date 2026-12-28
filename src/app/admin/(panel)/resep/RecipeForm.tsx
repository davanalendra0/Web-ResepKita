"use client";

import { useState, useTransition } from "react";
import type { Category } from "@/lib/data";
import { saveRecipe, type Input } from "./actions";

const input = "min-h-11 w-full rounded-2xl border border-forest bg-white px-4";
const btn = "min-h-11 min-w-11 rounded-full bg-mint px-3 font-semibold";

function move<T>(list: T[], i: number, to: number) {
  const next = [...list];
  const a = next[i];
  const b = next[to];
  if (a !== undefined && b !== undefined) {
    next[i] = b;
    next[to] = a;
  }
  return next;
}

export function RecipeForm({
  id,
  initial,
  categories,
}: {
  id: string | null;
  initial: Input;
  categories: Category[];
}) {
  const [d, setD] = useState(initial);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const set = (patch: Partial<Input>) => setD((old) => ({ ...old, ...patch }));

  const controls = (key: "ingredients" | "steps", i: number) => {
    const list: unknown[] = d[key];
    return (
      <div className="flex gap-2">
        <button
          type="button"
          aria-label="Naikkan"
          className={btn}
          onClick={() => set({ [key]: move(list, i, i - 1) })}
        >
          ↑
        </button>
        <button
          type="button"
          aria-label="Turunkan"
          className={btn}
          onClick={() => set({ [key]: move(list, i, i + 1) })}
        >
          ↓
        </button>
        <button
          type="button"
          aria-label="Hapus baris"
          className={btn}
          onClick={() => set({ [key]: list.filter((_, n) => n !== i) })}
        >
          ✕
        </button>
      </div>
    );
  };
  const ing = (i: number, patch: object) =>
    set({
      ingredients: d.ingredients.map((x, n) =>
        n === i ? { ...x, ...patch } : x,
      ),
    });

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => setError(await saveRecipe(id, d)));
      }}
    >
      <label>
        Judul
        <input
          required
          maxLength={200}
          className={input}
          value={d.title}
          onChange={(e) => set({ title: e.target.value })}
        />
      </label>
      <label>
        Slug (kosongkan agar otomatis)
        <input
          maxLength={220}
          className={input}
          value={d.slug}
          onChange={(e) => set({ slug: e.target.value })}
        />
      </label>
      <label>
        Deskripsi
        <textarea
          className={input}
          rows={3}
          value={d.description}
          onChange={(e) => set({ description: e.target.value })}
        />
      </label>
      <label>
        Jenis
        <select
          className={input}
          value={d.type}
          onChange={(e) =>
            set({ type: e.target.value as Input["type"], category_id: "" })
          }
        >
          <option value="food">Makanan</option>
          <option value="drink">Minuman</option>
        </select>
      </label>
      {d.type === "food" && (
        <label>
          Kategori
          <select
            className={input}
            value={d.category_id}
            onChange={(e) => set({ category_id: e.target.value })}
          >
            <option value="">Tanpa kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          Persiapan (menit)
          <input
            type="number"
            min={0}
            className={input}
            value={d.prep}
            onChange={(e) => set({ prep: Number(e.target.value) })}
          />
        </label>
        <label>
          Memasak (menit)
          <input
            type="number"
            min={0}
            className={input}
            value={d.cook}
            onChange={(e) => set({ cook: Number(e.target.value) })}
          />
        </label>
      </div>
      <h2 className="font-serif text-2xl font-extrabold">Bahan</h2>
      {d.ingredients.map((x, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_auto]">
          <input
            aria-label={`Nama bahan ${i + 1}`}
            placeholder="Nama"
            className={input}
            value={x.name}
            onChange={(e) => ing(i, { name: e.target.value })}
          />
          <input
            aria-label={`Takaran ${i + 1}`}
            placeholder="Takaran"
            className={input}
            value={x.amount}
            onChange={(e) => ing(i, { amount: e.target.value })}
          />
          {controls("ingredients", i)}
        </div>
      ))}
      <button
        type="button"
        className={btn}
        onClick={() =>
          set({ ingredients: [...d.ingredients, { name: "", amount: "" }] })
        }
      >
        + Tambah bahan
      </button>
      <h2 className="font-serif text-2xl font-extrabold">Langkah</h2>
      {d.steps.map((s, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <textarea
            aria-label={`Langkah ${i + 1}`}
            className={input}
            value={s}
            onChange={(e) =>
              set({
                steps: d.steps.map((x, n) => (n === i ? e.target.value : x)),
              })
            }
          />
          {controls("steps", i)}
        </div>
      ))}
      <button
        type="button"
        className={btn}
        onClick={() => set({ steps: [...d.steps, ""] })}
      >
        + Tambah langkah
      </button>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <button
        disabled={pending}
        className="min-h-11 rounded-full bg-lime font-extrabold disabled:opacity-60"
      >
        {pending ? "Menyimpan…" : "Publish"}
      </button>
    </form>
  );
}
