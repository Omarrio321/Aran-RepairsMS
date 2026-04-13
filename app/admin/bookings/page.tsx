import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BookingsTable } from "./bookings-table";

export const metadata: Metadata = { title: "Bookings — Aran Repairs Admin" };

export default async function BookingsPage() {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: bookings } = await (supabase as any)
    .from("bookings")
    .select(
      "id, reference, customer_name, phone, email, brand_name_snapshot, model_name_snapshot, total_cents, currency, status, payment_status, service_method, scheduled_at, source, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {bookings?.length ?? 0} booking{(bookings?.length ?? 0) !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/admin/bookings/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          + New Booking
        </Link>
      </div>

      <BookingsTable bookings={bookings ?? []} />
    </div>
  );
}
