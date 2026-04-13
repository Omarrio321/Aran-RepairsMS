import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminBookingForm } from "./admin-booking-form";

export const metadata: Metadata = { title: "New Booking — Aran Repairs Admin" };

export default async function NewBookingAdminPage() {
  const supabase = await createClient(true);

  const [{ data: brands }, { data: models }, { data: repairTypes }, { data: prices }] =
    await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any).from("brands").select("id, name, device_type_id").order("name"),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("models")
        .select("id, name, brand_id")
        .eq("active", true)
        .order("name"),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any).from("repair_types").select("id, name, base_duration_minutes").order("name"),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("model_repair_prices")
        .select("id, model_id, repair_type_id, price_cents, currency")
        .eq("active", true),
    ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/bookings"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Bookings
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="font-semibold">New Booking</span>
      </div>

      <AdminBookingForm
        brands={brands ?? []}
        models={models ?? []}
        repairTypes={repairTypes ?? []}
        prices={prices ?? []}
      />
    </div>
  );
}
