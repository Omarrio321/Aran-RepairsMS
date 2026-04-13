import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ShopGrid } from "./shop-grid";

export const metadata: Metadata = {
  title: "Shop — Aran Repairs",
  description: "Buy refurbished phones, accessories, and more at great prices.",
};

export default async function ShopPage() {
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: products } = await (supabase as any)
    .from("products")
    .select("id, sku, name, category, brand, model, description, price_cents, stock, condition, image_url")
    .eq("status", "active")
    .order("category")
    .order("name");

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight">Shop</h1>
        <p className="mt-2 text-muted-foreground">
          Refurbished phones, accessories, and more — all tested and ready to use.
        </p>
      </div>
      <ShopGrid products={products ?? []} />
    </div>
  );
}
