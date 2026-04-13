import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Products — Aran Repairs Admin" };

const CATEGORY_LABELS: Record<string, string> = {
  refurbished_phone: "Refurbished Phone",
  accessory: "Accessory",
  audio: "Audio",
  power: "Power",
};

const CONDITION_LABELS: Record<string, string> = {
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
  na: "—",
};

export default async function ProductsPage() {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: products } = await (supabase as any)
    .from("products")
    .select("id, sku, name, category, brand, price_cents, stock, condition, status, updated_at")
    .order("category")
    .order("name");

  type Product = {
    id: string;
    sku: string;
    name: string;
    category: string;
    brand: string | null;
    price_cents: number;
    stock: number;
    condition: string | null;
    status: string;
    updated_at: string;
  };

  const list = (products ?? []) as Product[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">{list.length} product(s)</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          + Add Product
        </Link>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Product</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Category</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Price</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Stock</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  No products yet
                </td>
              </tr>
            )}
            {list.map((p) => (
              <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{p.sku}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <Badge variant="secondary" className="w-fit text-xs">
                      {CATEGORY_LABELS[p.category] ?? p.category}
                    </Badge>
                    {p.condition && p.condition !== "na" && (
                      <span className="text-xs text-muted-foreground">
                        {CONDITION_LABELS[p.condition]}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 font-semibold">{formatCurrency(p.price_cents, "EUR")}</td>
                <td className="px-4 py-3">
                  <span
                    className={
                      p.stock === 0
                        ? "text-destructive"
                        : p.stock < 3
                          ? "text-amber-600"
                          : "text-foreground"
                    }
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={p.status === "active" ? "default" : "secondary"}>
                    {p.status === "active" ? "Active" : "Hidden"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/products/${p.id}`}>
                    <Button variant="ghost" size="sm" className="text-xs">Edit</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
