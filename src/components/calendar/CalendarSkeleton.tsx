import { Skeleton } from "@/components/ui/skeleton";

export function CalendarSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-44 rounded-lg" />
      </div>

      {/* Calendar Card Skeleton */}
      <div className="bg-card p-6 rounded-2xl shadow-sm border border-foreground/5 space-y-6">
        {/* Calendar Header/Toolbar Skeleton */}
        <div className="flex items-center justify-between pb-4 border-b border-foreground/5">
          <div className="flex gap-2">
            <Skeleton className="h-9 w-12" />
            <Skeleton className="h-9 w-12" />
            <Skeleton className="h-9 w-16" />
          </div>
          <Skeleton className="h-7 w-32" />
          <div className="flex gap-1">
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-9 w-16" />
          </div>
        </div>

        {/* Grid Skeleton */}
        <div className="grid grid-cols-7 gap-4 h-[500px]">
          {[1, 2, 3, 4, 5, 6, 7].map((col) => (
            <div key={col} className="space-y-4">
              <Skeleton className="h-4 w-full opacity-50" />
              <div className="space-y-2 pt-4">
                {col % 2 === 0 && (
                  <Skeleton className="h-12 w-full rounded-md bg-primary/10" />
                )}
                {col % 3 === 0 && (
                  <Skeleton className="h-16 w-full rounded-md bg-amber-500/10" />
                )}
                <div className="h-full border-l border-foreground/5 border-dashed" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
