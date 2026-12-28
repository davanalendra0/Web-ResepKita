import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-10 text-center">
      <h1 className="font-serif text-4xl font-extrabold">
        Halaman tidak ditemukan
      </h1>
      <Link href="/resep" className="mt-4 inline-block underline">
        Lihat daftar resep
      </Link>
    </main>
  );
}