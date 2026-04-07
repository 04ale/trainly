import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div className="space-y-10 mx-auto animate-in fade-in duration-500">
      {/* Header Skeleton */}
      <header className="space-y-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-80" />
      </header>

      {/* Stats Grid Skeleton */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-card p-6 rounded-3xl shadow-sm border border-foreground/5 space-y-4">
            <div className="flex justify-between items-center">
              <Skeleton className="h-9 w-9 rounded-xl" />
              <Skeleton className="h-4 w-4 rounded-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
            <Skeleton className="h-3 w-1/4" />
          </div>
        ))}
      </section>

      {/* Quick Actions Skeleton */}
      <div className="flex gap-4">
        <Skeleton className="h-12 w-48 rounded-2xl" />
        <Skeleton className="h-12 w-40 rounded-2xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Agenda Section Skeleton */}
        <section className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-24" />
          </div>

          <div className="bg-card rounded-3xl shadow-sm border border-foreground/5 overflow-hidden divide-y divide-foreground/5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 flex items-center gap-4">
                <Skeleton className="h-4 w-10" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        </section>

        {/* Sidebar Widgets Skeleton */}
        <div className="space-y-10">
          {/* Top Services Skeleton */}
          <section className="space-y-6">
            <div className="flex justify-between items-center">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
            <div className="bg-card p-6 rounded-3xl border border-foreground/5 space-y-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          </section>

          {/* Retention Section Skeleton */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>

            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="bg-card p-5 rounded-3xl border border-foreground/5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-12 w-full rounded-2xl" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
