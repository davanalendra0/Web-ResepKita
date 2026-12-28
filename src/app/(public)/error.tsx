"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="text-center">
      <p className="mb-4">Maaf, resep belum bisa dimuat.</p>
      <button
        onClick={reset}
        className="min-h-11 rounded-full bg-lime px-6 font-extrabold"
      >
        Coba lagi
      </button>
    </div>
  );
}