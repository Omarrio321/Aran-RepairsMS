import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";
import { AddToCartButton } from "./add-to-cart-button";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ productId: string }>;
}): Promise<Metadata> {
  const { productId } = await params;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from("products")
    .select("name")
    .eq("id", productId)
    .single();
  return { title: data ? `${data.name} — Aran Repairs Shop` : "Product" };
}

const CONDITION_LABELS: Record<string, string> = {
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
};

const CONDITION_COLORS: Record<string, string> = {
  like_new: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  good: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  fair: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};

const CATEGORY_LABELS: Record<string, string> = {
  refurbished_phone: "Refurbished Phones",
  accessory: "Accessories",
  audio: "Audio",
  power: "Power",
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: product } = await (supabase as any)
    .from("products")
    .select("*")
    .eq("id", productId)
    .eq("status", "active")
    .single();

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/shop" className="flex items-center gap-1 hover:text-foreground transition-colors">
          <ArrowLeft className="size-3.5" />
          Shop
        </Link>
        <span>/</span>
        <span>{CATEGORY_LABELS[product.category] ?? product.category}</span>
        <span>/</span>
        <span className="text-foreground font-medium">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <div className="aspect-square rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full rounded-xl object-cover"
            />
          ) : (
            <div className="text-center">
              <p className="text-5xl font-bold opacity-10">{product.name[0]}</p>
              <p className="mt-2 text-sm opacity-40">No image</p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm text-muted-foreground">
              {CATEGORY_LABELS[product.category] ?? product.category}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">{product.name}</h1>
            {product.condition && product.condition !== "na" && (
              <span
                className={cn(
                  "mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                  CONDITION_COLORS[product.condition]
                )}
              >
                {CONDITION_LABELS[product.condition]}
              </span>
            )}
          </div>

          <p className="text-3xl font-bold">
            {formatCurrency(product.price_cents, "EUR")}
          </p>

          {product.stock > 0 ? (
            <Badge
              variant="outline"
              className="w-fit border-emerald-300 text-emerald-700 dark:border-emerald-700 dark:text-emerald-400"
            >
              {product.stock} in stock
            </Badge>
          ) : (
            <Badge variant="secondary" className="w-fit">Out of Stock</Badge>
          )}

          {product.description && (
            <p className="text-muted-foreground text-sm leading-relaxed">{product.description}</p>
          )}

          <Separator />

          <AddToCartButton
            product={{
              id: product.id,
              name: product.name,
              price_cents: product.price_cents,
              image_url: product.image_url,
              stock: product.stock,
            }}
          />

          {/* Trust signals */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { icon: <ShieldCheck className="size-4" />, label: "Tested & Verified" },
              { icon: <Truck className="size-4" />, label: "Fast Delivery" },
              { icon: <RefreshCw className="size-4" />, label: "14-day Returns" },
            ].map(({ icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1.5 rounded-lg bg-muted/40 p-3 text-center text-xs text-muted-foreground"
              >
                <span className="text-primary">{icon}</span>
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
