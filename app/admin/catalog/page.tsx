import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { CatalogTabs } from "./catalog-tabs";
import type {
  DeviceTypeRow,
  BrandRow,
  ModelRow,
  RepairTypeRow,
  PriceRow,
} from "./catalog-tabs";

export const metadata: Metadata = { title: "Catalog — Aran Repairs" };

export default async function CatalogPage() {
  const supabase = await createClient(true);

  // Fetch all catalog data in parallel
  const [
    { data: deviceTypes },
    { data: brands },
    { data: models },
    { data: repairTypes },
    { data: prices },
  ] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("device_types").select("id, name, slug, icon, sort_order").order("sort_order"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("brands")
      .select("id, name, slug, device_type_id, logo_url, device_types(name)")
      .order("name"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("models")
      .select("id, name, brand_id, release_year, active, brands(name)")
      .order("name"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("repair_types")
      .select("id, name, description, base_duration_minutes, icon")
      .order("name"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("model_repair_prices")
      .select(
        "id, model_id, repair_type_id, price_cents, currency, active, models(name, brands(name)), repair_types(name)"
      )
      .order("model_id"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Catalog</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage device types, brands, models, repair types, and pricing.
        </p>
      </div>

      <CatalogTabs
        deviceTypes={(deviceTypes ?? []) as DeviceTypeRow[]}
        brands={(brands ?? []) as BrandRow[]}
        models={(models ?? []) as ModelRow[]}
        repairTypes={(repairTypes ?? []) as RepairTypeRow[]}
        prices={(prices ?? []) as PriceRow[]}
      />
    </div>
  );
}
