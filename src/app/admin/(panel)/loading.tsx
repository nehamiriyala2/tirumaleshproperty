import { Card, Skeleton } from "@/components/admin/ui";

export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden>
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="p-5 sm:p-6">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-11 rounded-xl" />
            </div>
            <Skeleton className="mt-1 h-9 w-16" />
            <Skeleton className="mt-3 h-4 w-24" />
          </Card>
        ))}
      </div>
      <div className="mt-6" aria-hidden>
        <Card className="space-y-3 p-5 sm:p-6">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </Card>
      </div>
    </div>
  );
}
