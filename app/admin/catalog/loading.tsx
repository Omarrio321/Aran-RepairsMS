import { Skeleton } from "@/components/ui/skeleton";
import { TableSkeleton } from "@/components/features/admin/page-skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="flex gap-2 border-b pb-0">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-28 rounded-none rounded-t-md" />
        ))}
      </div>
      <TableSkeleton rows={8} />
    </div>
  );
}
