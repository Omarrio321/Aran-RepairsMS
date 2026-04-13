export default function BrandPage({
  params,
}: {
  params: Promise<{ deviceType: string; brand: string }>;
}) {
  return <div className="p-8">Models for brand (Phase 3)</div>;
}
