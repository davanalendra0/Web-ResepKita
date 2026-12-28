"use client";

import { useEffect } from "react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("Public route error:", error);
  }, [error]);

  return (
    <section
      role="alert"
      aria-labelledby="error-heading"
      className="mx-auto flex min-h-[40vh] max-w-xl flex-col items-center justify-center rounded-3xl bg-white p-8 text-center"
    >
      <p className="text-xs font-extrabold tracking-[0.08em] text-danger uppercase">
        Terjadi Kesalahan
      </p>
      <h1
        id="error-heading"
        className="mt-2 font-serif text-3xl font-extrabold text-forest"
      >
        Maaf, resep belum bisa dimuat
      </h1>
      <p className="mt-3 text-sm text-forest/80">
        Koneksi ke database atau data resep sedang bermasalah. Coba muat ulang
        halaman ini.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-lime px-6 font-extrabold text-forest hover:shadow-md motion-safe:transition-shadow"
      >
        Coba lagi
      </button>
    </section>
  );
}