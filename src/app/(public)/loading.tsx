const SKELETON_COUNT = 3;
const SKELETON_KEYS = Array.from(
  { length: SKELETON_COUNT },
  (_, index) => `recipe-skeleton-${index}`
);

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat resep"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {SKELETON_KEYS.map((key) => (
        <div
          key={key}
          aria-hidden="true"
          className="h-60 rounded-3xl bg-mint motion-safe:animate-pulse"
        />
      ))}
      <span className="sr-only">Memuat resep...</span>
    </div>
  );
}