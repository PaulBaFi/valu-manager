export default function WorkspaceLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl space-y-6"
      aria-label="Cargando página"
      aria-busy="true"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-surface-accent" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded-md bg-surface-accent" />
        </div>

        <div className="h-10 w-36 animate-pulse rounded-xl bg-surface-accent" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-xl border border-line-base bg-surface-card"
          />
        ))}
      </div>

      <div className="space-y-4 rounded-xl border border-line-base bg-surface-card p-5">
        <div className="h-10 w-full animate-pulse rounded-lg bg-surface-accent" />

        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-12 w-full animate-pulse rounded-lg bg-surface-accent/70"
          />
        ))}
      </div>
    </div>
  );
}
