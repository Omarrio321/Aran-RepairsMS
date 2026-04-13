import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PaymentsTable } from "./payments-table";

export const metadata: Metadata = { title: "Payments — Aran Repairs Admin" };

export default async function PaymentsPage() {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: payments } = await (supabase as any)
    .from("payments")
    .select("id, reference_id, type, customer_name, amount_cents, currency, status, provider, notes, created_at")
    .order("created_at", { ascending: false })
    .limit(300);

  // Also fetch bookings pending cash payment
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: pendingBookings } = await (supabase as any)
    .from("bookings")
    .select("id, reference, customer_name, total_cents, currency, payment_status")
    .eq("payment_status", "pending")
    .neq("status", "cancelled")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
        <p className="mt-1 text-sm text-muted-foreground">Transaction ledger</p>
      </div>
      <PaymentsTable
        payments={payments ?? []}
        pendingBookings={pendingBookings ?? []}
      />
    </div>
  );
}
