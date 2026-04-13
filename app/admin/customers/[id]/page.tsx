export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <div><h1 className="text-2xl font-semibold tracking-tight">Customer Detail</h1><p className="mt-2 text-muted-foreground">Customer profile + devices + history (Phase 5)</p></div>;
}
