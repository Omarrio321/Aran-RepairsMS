import { TableSkeleton } from "@/components/features/admin/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-7 w-28" />
      <TableSkeleton rows={12} />
    </div>
  );
}
