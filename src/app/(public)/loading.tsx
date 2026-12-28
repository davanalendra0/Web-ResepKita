export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Memuat"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="h-60 rounded-3xl bg-mint motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}