export default function ApiKeysLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2 border-b border-[var(--border)] pb-5">
        <div className="h-3 w-28 rounded bg-[var(--surface-2)]" />
        <div className="h-7 w-40 rounded bg-[var(--surface-2)]" />
        <div className="h-4 w-96 max-w-full rounded bg-[var(--surface-2)]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card h-24 bg-[var(--surface)]" />
        ))}
      </div>
      <div className="card h-36 bg-[var(--surface)]" />
      <div className="card h-56 bg-[var(--surface)]" />
    </div>
  );
}
