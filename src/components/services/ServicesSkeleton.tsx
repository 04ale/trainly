import { Skeleton } from "@/components/ui/skeleton";

export function ServicesSkeleton() {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-12 w-40 rounded-xl" />
      </div>

      {/* Services Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-card p-6 rounded-3xl shadow-sm border border-foreground/5 space-y-6"
          >
            <div className="space-y-4">
              <Skeleton className="w-12 h-12 rounded-2xl" />
              
              <div className="space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              </div>

              <div className="pt-4 border-t border-foreground/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-4 h-4 rounded-full" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-7 w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
