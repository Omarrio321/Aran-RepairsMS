"use client";

import { AdminErrorBoundary } from "@/components/features/admin/error-boundary";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <AdminErrorBoundary error={error} reset={reset} title="Failed to load customers" />;
}
