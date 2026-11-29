/** Skeleton shown while a public page loads. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="bg-navy-950 py-20">
        <div className="container-x">
          <div className="mx-auto h-4 w-40 animate-pulse rounded bg-white/10" />
          <div className="mx-auto mt-6 h-10 w-3/4 max-w-xl animate-pulse rounded bg-white/10" />
          <div className="mx-auto mt-4 h-4 w-2/3 max-w-md animate-pulse rounded bg-white/10" />
        </div>
      </div>
      <div className="container-x grid gap-6 py-14 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="overflow-hidden rounded-3xl border border-line bg-white">
            <div className="aspect-[4/3] animate-pulse bg-sand-100" />
            <div className="space-y-3 p-6">
              <div className="h-6 w-2/3 animate-pulse rounded bg-sand-100" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-sand-100" />
              <div className="h-16 animate-pulse rounded-2xl bg-sand-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
