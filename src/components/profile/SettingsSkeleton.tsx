import { Skeleton } from "@/components/ui/skeleton";

export function SettingsSkeleton() {
  return (
    <div className="mx-auto px-4 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-10 w-40 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Working Hours Card Skeleton */}
        <div className="bg-card p-8 rounded-3xl shadow-sm border border-foreground/5 space-y-6">
          <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-64" />
            </div>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="p-4 rounded-2xl border border-foreground/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-6 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-9 w-20 rounded-lg" />
                  <Skeleton className="h-9 w-20 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Message Templates Card Skeleton */}
        <div className="bg-card p-8 rounded-3xl shadow-sm border border-foreground/5 space-y-6">
          <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-72" />
            </div>
          </div>
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-32 w-full rounded-2xl" />
              </div>
            ))}
          </div>
        </div>

        {/* Booking Rules Card Skeleton */}
        <div className="bg-card p-8 rounded-3xl shadow-sm border border-foreground/5 space-y-6">
          <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-64" />
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-4 w-60" />
            <div className="flex items-center gap-4">
              <Skeleton className="h-10 w-24 rounded-xl" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </div>

        {/* Anamnesis Questions Card Skeleton */}
        <div className="bg-card p-8 rounded-3xl shadow-sm border border-foreground/5 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="w-10 h-10 rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-56" />
                <Skeleton className="h-4 w-72" />
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-24 w-full rounded-2xl" />
            {[1, 2].map((i) => (
              <div key={i} className="p-4 rounded-2xl border border-foreground/5 space-y-4">
                <Skeleton className="h-10 w-full rounded-xl" />
                <div className="flex justify-between items-center">
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-8 w-8 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Security Section Card Skeleton */}
        <div className="bg-card p-8 rounded-3xl shadow-sm border border-foreground/5 space-y-4">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-full max-w-md" />
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
      </div>

      {/* Footer Buttons Skeleton */}
      <div className="flex items-center justify-end gap-2 border-t pt-6">
        <Skeleton className="h-10 w-40 rounded-xl" />
      </div>
    </div>
  );
}
