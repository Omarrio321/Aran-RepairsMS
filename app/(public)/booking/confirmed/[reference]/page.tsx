export default function BookingConfirmedPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  return <div className="p-8">Booking confirmed (Phase 4)</div>;
}
