"use server";

import { redirect } from "next/navigation";
import { serverClient } from "@/lib/supabase-server";

const WINDOW_MS = 15 * 60_000;
const MAX_FAILED_ATTEMPTS = 5;
const ADMIN_RECIPES_PATH = "/admin/resep";

// Pembatas sederhana di memori server: 5 kali gagal per 15 menit.
const failedAttempts: number[] = [];

function pruneFailedAttempts(now: number): void {
  while (failedAttempts.length > 0 && now - failedAttempts[0]! >= WINDOW_MS) {
    failedAttempts.shift();
  }
}

export async function login(
  _previousState: string,
  formData: FormData
): Promise<string> {
  const now = Date.now();
  pruneFailedAttempts(now);

  if (failedAttempts.length >= MAX_FAILED_ATTEMPTS) {
    return "Terlalu banyak percobaan. Coba lagi dalam 15 menit.";
  }

  const adminEmail = process.env.SUPABASE_ADMIN_EMAIL?.trim();
  if (!adminEmail) {
    return "Konfigurasi email admin belum tersedia.";
  }

  const password = String(formData.get("password") ?? "");
  if (!password) {
    return "Password wajib diisi.";
  }

  const supabase = await serverClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: adminEmail,
    password,
  });

  const isAdmin = data.user?.app_metadata?.role === "admin";

  if (error || !data.user || !isAdmin) {
    failedAttempts.push(Date.now());
    if (!error) {
      await supabase.auth.signOut();
    }
    return "Password salah";
  }

  failedAttempts.length = 0;
  redirect(ADMIN_RECIPES_PATH);
}