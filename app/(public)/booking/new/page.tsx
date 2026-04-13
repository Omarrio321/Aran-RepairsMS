import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { BookingWizard } from "./booking-wizard";

export const metadata: Metadata = {
  title: "Book a Repair — Aran Repairs",
  description: "Book your smartphone or tablet repair online. Fixed prices, same-day service.",
};

export default async function BookingNewPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string }>;
}) {
  const { model: preselectedModelId } = await searchParams;
  const supabase = await createClient();

  const [
    { data: deviceTypes },
    { data: brands },
    { data: models },
    { data: repairTypes },
    { data: prices },
  ] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("device_types").select("id, name, slug, icon").order("sort_order"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("brands").select("id, name, slug, device_type_id").order("name"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("models")
      .select("id, name, brand_id, release_year")
      .eq("active", true)
      .order("name"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("repair_types").select("id, name, description, base_duration_minutes").order("name"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("model_repair_prices")
      .select("id, model_id, repair_type_id, price_cents, currency")
      .eq("active", true),
  ]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Book a Repair</h1>
        <p className="mt-2 text-muted-foreground">
          Fixed prices · Same-day service · 90-day warranty
        </p>
      </div>

      <BookingWizard
        deviceTypes={deviceTypes ?? []}
        brands={brands ?? []}
        models={models ?? []}
        repairTypes={repairTypes ?? []}
        prices={prices ?? []}
        preselectedModelId={preselectedModelId ?? null}
      />
    </div>
  );
}
