import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN_LOGIN_PATH = "/admin/login";

function readPublicSupabaseEnv(): { url: string; publishableKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Missing Supabase public environment variables: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
    );
  }

  return { url, publishableKey };
}

export async function serverClient(): Promise<SupabaseClient> {
  const { url, publishableKey } = readPublicSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component tidak boleh menulis cookie; proxy.ts yang menanganinya.
        }
      },
    },
  });
}

// Panggil di setiap halaman dan action admin.
export async function requireAdmin(): Promise<SupabaseClient> {
  const supabase = await serverClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || data.user?.app_metadata?.role !== "admin") {
    redirect(ADMIN_LOGIN_PATH);
  }

  return supabase;
}