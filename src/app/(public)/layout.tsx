import Link from "next/link";

const nav = "inline-flex min-h-11 items-center font-semibold hover:text-leaf";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-forest py-3">
        <Link href="/" className="font-serif text-2xl font-extrabold">
          ResepKita
        </Link>
        <nav className="flex gap-5">
          <Link href="/" className={nav}>
            Beranda
          </Link>
          <Link href="/resep" className={nav}>
            Semua Resep
          </Link>
        </nav>
      </header>
      <main className="flex-1 py-10">{children}</main>
      <footer className="flex justify-between border-t border-forest py-4 text-sm">
        <p>© {new Date().getFullYear()} ResepKita</p>
        <Link href="/admin/login" className="underline">
          Admin
        </Link>
      </footer>
    </div>
  );
}