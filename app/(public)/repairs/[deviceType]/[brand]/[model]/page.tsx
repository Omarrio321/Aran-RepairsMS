export default function ModelRepairsPage({
  params,
}: {
  params: Promise<{ deviceType: string; brand: string; model: string }>;
}) {
  return <div className="p-8">Repair prices for model (Phase 3)</div>;
}
