import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";

export function AppointmentsSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        {/* Search and Filter Skeleton */}
        <div className="p-4 border-b bg-muted/20 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
          
          <div className="flex bg-muted/50 p-1 rounded-xl shrink-0 w-full sm:w-auto overflow-x-auto gap-1">
            <Skeleton className="h-9 w-20 rounded-lg" />
            <Skeleton className="h-9 w-20 rounded-lg" />
            <Skeleton className="h-9 w-24 rounded-lg" />
            <Skeleton className="h-9 w-20 rounded-lg" />
          </div>
        </div>

        {/* Table Skeleton */}
        <div className="overflow-x-auto">
            <Table>
            <TableHeader>
                <TableRow className="hover:bg-transparent">
                {[1, 2, 3, 4, 5].map((i) => (
                    <TableHead key={i} className="h-12 border-b-0">
                    <Skeleton className="h-4 w-24" />
                    </TableHead>
                ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {[1, 2, 3, 4, 5, 6].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                    {/* Cliente */}
                    <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                            <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                        </div>
                    </TableCell>
                    {/* Serviço */}
                    <TableCell className="py-4">
                        <Skeleton className="h-4 w-28" />
                    </TableCell>
                    {/* Data e Hora */}
                    <TableCell className="py-4">
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-3 w-12" />
                        </div>
                    </TableCell>
                    {/* Valor */}
                    <TableCell className="py-4">
                        <Skeleton className="h-4 w-16" />
                    </TableCell>
                    {/* Status */}
                    <TableCell className="py-4">
                        <div className="flex gap-1">
                            <Skeleton className="h-8 w-8 rounded-md" />
                            <Skeleton className="h-8 w-8 rounded-md" />
                            <Skeleton className="h-8 w-8 rounded-md" />
                        </div>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </div>

        {/* Footer Skeleton */}
        <div className="p-4 border-t bg-muted/20 flex items-center justify-between">
          <Skeleton className="h-4 w-40" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-24 rounded-md" />
            <Skeleton className="h-9 w-24 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
