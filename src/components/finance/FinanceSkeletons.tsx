import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function FinanceSkeletons() {
  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-700">
      {/* Summary Skeletons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="rounded-3xl shadow-sm border p-5 sm:p-6 overflow-hidden">
            <div className="flex items-start justify-between">
              <div className="space-y-3 w-full">
                <Skeleton className="h-3 w-20 sm:w-24" />
                <Skeleton className="h-7 sm:h-8 w-28 sm:w-32" />
                <Skeleton className="h-3 w-16 sm:w-20" />
              </div>
              <Skeleton className="h-9 w-9 sm:h-10 sm:w-10 rounded-2xl shrink-0" />
            </div>
          </Card>
        ))}
      </div>

      {/* Tables Skeletons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {[1, 2].map((i) => (
          <Card key={i} className="rounded-3xl shadow-sm border overflow-hidden">
            <div className="p-5 sm:p-6 border-b bg-muted/20 flex items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-5 w-24 sm:w-32" />
                <Skeleton className="h-3 w-32 sm:w-48" />
              </div>
              <Skeleton className="h-9 w-24 sm:w-40 rounded-xl" />
            </div>
            <div className="p-5 sm:p-6 space-y-4">
              {[1, 2, 3, 4, 5].map((j) => (
                <div key={j} className="flex justify-between items-center py-2 border-b border-muted/50 last:border-0">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-16 sm:w-20" />
                    <Skeleton className="h-3 w-10 sm:w-12" />
                  </div>
                  <Skeleton className="h-4 w-20 sm:w-24" />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
