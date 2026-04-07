import { Skeleton } from "@/components/ui/skeleton";

export function ProfileSkeleton() {
  return (
    <div className="mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Skeleton */}
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-4 w-72" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card Skeleton */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-card p-6 rounded-3xl shadow-sm border border-foreground/5 text-center space-y-4">
            <div className="relative inline-block">
              <Skeleton className="w-24 h-24 rounded-full mx-auto" />
            </div>
            <div className="space-y-2 flex flex-col items-center">
              <Skeleton className="h-7 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>

          {/* Subscription Card Skeleton */}
          <div className="bg-muted/30 border border-foreground/5 p-6 rounded-3xl space-y-4">
            <div className="flex items-center gap-2">
              <Skeleton className="w-5 h-5 rounded-full" />
              <Skeleton className="h-6 w-32" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        </div>

        {/* Account Details Skeleton */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card p-8 rounded-3xl shadow-sm border border-foreground/5 space-y-6">
            <Skeleton className="h-7 w-40 mb-4" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Skeleton className="h-3 w-24" />
                <div className="grid grid-cols-2 gap-3 mt-1">
                  <Skeleton className="h-11 w-full rounded-xl" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              </div>
            </div>

            <div className="pt-6 flex justify-end">
              <Skeleton className="h-10 w-32 rounded-xl" />
            </div>
          </div>

          {/* Privacy Section Skeleton */}
          <div className="bg-card p-8 rounded-3xl shadow-sm border border-foreground/5 space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full max-w-md" />
            <Skeleton className="h-10 w-32 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
