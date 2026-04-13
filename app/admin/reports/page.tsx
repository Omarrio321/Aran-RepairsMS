import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ReportsCharts } from "./reports-charts";

export const metadata: Metadata = { title: "Reports — Aran Repairs Admin" };

export default async function ReportsPage() {
  const supabase = await createClient(true);

  // Fetch all bookings for reports (last 90 days)
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const [
    { data: bookings },
    { data: revenuePayments },
    { data: topModels },
    { data: repairVolume },
  ] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("bookings")
      .select("id, total_cents, status, created_at")
      .gte("created_at", ninetyDaysAgo.toISOString())
      .order("created_at"),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("payments")
      .select("amount_cents, currency, created_at, status")
      .eq("status", "success")
      .gte("created_at", ninetyDaysAgo.toISOString())
      .order("created_at"),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("bookings")
      .select("brand_name_snapshot, model_name_snapshot")
      .neq("status", "cancelled")
      .gte("created_at", ninetyDaysAgo.toISOString()),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("booking_items")
      .select("repair_name_snapshot"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
        <p className="mt-1 text-sm text-muted-foreground">Last 90 days of activity</p>
      </div>

      <ReportsCharts
        bookings={bookings ?? []}
        revenuePayments={revenuePayments ?? []}
        topModels={topModels ?? []}
        repairVolume={repairVolume ?? []}
      />
    </div>
  );
}
