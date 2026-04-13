import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { BookingStatusControl } from "./booking-status-control";

export const metadata: Metadata = { title: "Booking Detail — Aran Repairs Admin" };

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  in_progress: "In Progress",
  completed: "Completed",
  picked_up: "Picked Up",
  cancelled: "Cancelled",
};

const SERVICE_LABELS: Record<string, string> = {
  drop_off: "Drop-off",
  pickup: "Pickup",
  courier: "Courier",
};

const PAYMENT_LABELS: Record<string, string> = {
  pending: "Pending",
  success: "Paid",
  refunded: "Refunded",
  failed: "Failed",
};

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: booking } = await (supabase as any)
    .from("bookings")
    .select(
      `id, reference, customer_name, phone, email, model_id, model_name_snapshot, brand_name_snapshot,
       total_cents, currency, status, payment_status, service_method, scheduled_at, internal_notes,
       source, created_at, updated_at, customer_id,
       booking_items(id, repair_name_snapshot, price_cents)`
    )
    .eq("id", id)
    .single();

  if (!booking) notFound();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/bookings"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Bookings
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-mono text-sm font-semibold">{booking.reference}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {booking.source === "admin" ? "Admin" : "Website"}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left — 2/3 */}
        <div className="space-y-6 lg:col-span-2">
          {/* Device + Repairs */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {booking.brand_name_snapshot} {booking.model_name_snapshot}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {(booking.booking_items as Array<{ id: string; repair_name_snapshot: string; price_cents: number }>).map(
                  (item) => (
                    <div key={item.id} className="flex items-center justify-between px-6 py-3 text-sm">
                      <span>{item.repair_name_snapshot}</span>
                      <span className="font-medium">
                        {formatCurrency(item.price_cents, booking.currency)}
                      </span>
                    </div>
                  )
                )}
              </div>
              <Separator />
              <div className="flex items-center justify-between px-6 py-3 font-semibold">
                <span>Total</span>
                <span>{formatCurrency(booking.total_cents, booking.currency)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Customer */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{booking.customer_name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Phone</span>
                <a href={`tel:${booking.phone}`} className="font-medium hover:underline">
                  {booking.phone}
                </a>
              </div>
              {booking.email && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <a href={`mailto:${booking.email}`} className="font-medium hover:underline">
                    {booking.email}
                  </a>
                </div>
              )}
              {booking.customer_id && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-muted-foreground">CRM Record</span>
                  <Link
                    href={`/admin/customers/${booking.customer_id}`}
                    className="text-primary hover:underline text-xs"
                  >
                    View Customer →
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          <BookingStatusControl
            bookingId={id}
            currentStatus={booking.status}
            currentNotes={booking.internal_notes ?? ""}
          />
        </div>

        {/* Right — 1/3 */}
        <div className="space-y-4">
          <Card>
            <CardContent className="divide-y p-0">
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Booking Status</p>
                <p className="mt-1 font-semibold">{STATUS_LABELS[booking.status] ?? booking.status}</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Payment Status</p>
                <p className="mt-1 font-semibold">
                  {PAYMENT_LABELS[booking.payment_status] ?? booking.payment_status}
                </p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Service Method</p>
                <p className="mt-1 font-semibold">
                  {SERVICE_LABELS[booking.service_method] ?? booking.service_method}
                </p>
              </div>
              {booking.scheduled_at && (
                <div className="px-4 py-3">
                  <p className="text-xs text-muted-foreground">Scheduled</p>
                  <p className="mt-1 font-medium text-sm">{formatDateTime(booking.scheduled_at)}</p>
                </div>
              )}
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="mt-1 text-sm">{formatDateTime(booking.created_at)}</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="mt-1 text-sm">{formatDateTime(booking.updated_at)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
