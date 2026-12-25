import Link from "next/link";
import type { ReactNode } from "react";

const BRAND_NAME = "ResepKita";
const HOME_HREF = "/";
const CATALOG_HREF = "/resep";
const ADMIN_LOGIN_HREF = "/admin/login";

const NAV_LINK_CLASS =
  "inline-flex min-h-11 items-center font-semibold hover:text-leaf";

interface PublicLayoutProps {
  children: ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
  const currentYear = new Date().getFullYear();

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-forest py-3">
        <Link href={HOME_HREF} className="font-serif text-2xl font-extrabold">
          {BRAND_NAME}
        </Link>
        <nav aria-label="Navigasi utama" className="flex gap-5">
          <Link href={HOME_HREF} className={NAV_LINK_CLASS}>
            Beranda
          </Link>
          <Link href={CATALOG_HREF} className={NAV_LINK_CLASS}>
            Semua Resep
          </Link>
        </nav>
      </header>

      <main className="flex-1 py-10">{children}</main>

      <footer className="flex justify-between border-t border-forest py-4 text-sm">
        <p>
          © {currentYear} {BRAND_NAME}
        </p>
        <Link href={ADMIN_LOGIN_HREF} className="underline hover:text-leaf">
          Admin
        </Link>
      </footer>
    </div>
  );
}