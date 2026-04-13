import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle, Calendar, Phone, Mail, ArrowRight, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Booking Confirmed — Aran Repairs" };

export default async function BookingConfirmedPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: booking } = await (supabase as any)
    .from("bookings")
    .select(
      "id, reference, customer_name, phone, email, model_name_snapshot, brand_name_snapshot, total_cents, currency, service_method, scheduled_at, status, created_at, booking_items(repair_name_snapshot, price_cents)"
    )
    .eq("reference", reference)
    .single();

  if (!booking) notFound();

  const serviceLabels: Record<string, string> = {
    drop_off: "Drop-off at shop",
    pickup: "Pickup from you",
    courier: "Courier",
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      {/* Success header */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950">
          <CheckCircle className="size-8 text-emerald-600" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Booking Confirmed!</h1>
        <p className="mt-2 text-muted-foreground">
          We&apos;ve received your booking. You&apos;ll hear from us shortly.
        </p>
        <Badge variant="outline" className="mt-3 font-mono text-base px-4 py-1">
          {booking.reference}
        </Badge>
      </div>

      {/* Booking details */}
      <Card className="mb-6">
        <CardContent className="divide-y p-0">
          <div className="flex items-center gap-3 px-5 py-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Phone className="size-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Customer</p>
              <p className="font-medium">{booking.customer_name}</p>
              <p className="text-sm text-muted-foreground">{booking.phone}</p>
            </div>
          </div>

          {booking.email && (
            <div className="flex items-center gap-3 px-5 py-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Mail className="size-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="font-medium">{booking.email}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 px-5 py-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <MapPin className="size-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Service</p>
              <p className="font-medium">{serviceLabels[booking.service_method] ?? booking.service_method}</p>
            </div>
          </div>

          {booking.scheduled_at && (
            <div className="flex items-center gap-3 px-5 py-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Calendar className="size-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Requested date</p>
                <p className="font-medium">{formatDateTime(booking.scheduled_at)}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Repair items */}
      <Card className="mb-6">
        <CardContent className="p-0">
          <div className="px-5 py-3 border-b">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {booking.brand_name_snapshot} {booking.model_name_snapshot}
            </p>
          </div>
          <div className="divide-y">
            {(booking.booking_items as Array<{ repair_name_snapshot: string; price_cents: number }>).map(
              (item, i) => (
                <div key={i} className="flex items-center justify-between px-5 py-3 text-sm">
                  <span>{item.repair_name_snapshot}</span>
                  <span className="font-medium">{formatCurrency(item.price_cents, booking.currency)}</span>
                </div>
              )
            )}
          </div>
          <Separator />
          <div className="flex items-center justify-between px-5 py-3 font-semibold">
            <span>Total</span>
            <span>{formatCurrency(booking.total_cents, booking.currency)}</span>
          </div>
          <div className="px-5 pb-4">
            <p className="text-xs text-muted-foreground">Payment on collection · 90-day warranty</p>
          </div>
        </CardContent>
      </Card>

      {/* What's next */}
      <div className="mb-6 rounded-xl border bg-muted/30 p-5">
        <h2 className="mb-3 text-sm font-semibold">What happens next?</h2>
        <ol className="space-y-2.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <Clock className="mt-0.5 size-3.5 shrink-0 text-primary" />
            We&apos;ll confirm your booking within a few hours by phone or email.
          </li>
          <li className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
            Bring your device to Hoofdstraat 18, Soest at the agreed time.
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="mt-0.5 size-3.5 shrink-0 text-primary" />
            We&apos;ll call you when the repair is ready. Payment on pickup.
          </li>
        </ol>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <Button asChild size="lg">
          <Link href="/track">
            Track your repair <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
