import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase-server";

export const metadata: Metadata = { robots: { index: false } };

async function logout() {
  "use server";
  const supabase = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  const item = "inline-flex min-h-11 items-center font-semibold";
  return (
    <div className="min-h-screen lg:flex">
      <aside className="flex flex-wrap gap-5 bg-mint p-5 lg:w-52 lg:flex-col">
        <Link href="/admin/resep" className={item}>
          Resep
        </Link>
        <Link href="/admin/kategori" className={item}>
          Kategori
        </Link>
        <form action={logout}>
          <button className={item}>Keluar</button>
        </form>
      </aside>
      <main className="w-full max-w-3xl p-5 lg:p-10">{children}</main>
    </div>
  );
}