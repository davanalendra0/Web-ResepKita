import Link from "next/link";

const CATALOG_HREF = "/resep";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs font-extrabold tracking-[0.08em] text-leaf uppercase">
        404
      </p>
      <h1 className="mt-2 font-serif text-4xl font-extrabold text-forest">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 text-sm text-forest/80">
        Halaman atau resep yang kamu cari tidak tersedia atau sudah dipindahkan.
      </p>
      <Link
        href={CATALOG_HREF}
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-lime px-6 font-extrabold text-forest hover:shadow-md motion-safe:transition-shadow"
      >
        Lihat daftar resep
      </Link>
    </main>
  );
}