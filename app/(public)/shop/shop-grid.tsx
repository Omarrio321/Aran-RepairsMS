"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Package, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/lib/cart-store";
import { cn } from "@/lib/utils";

type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string | null;
  model: string | null;
  description: string | null;
  price_cents: number;
  stock: number;
  condition: string | null;
  image_url: string | null;
};

const CATEGORY_LABELS: Record<string, string> = {
  refurbished_phone: "Phones",
  accessory: "Accessories",
  audio: "Audio",
  power: "Power",
};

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

export function ShopGrid({ products }: { products: Product[] }) {
  const [category, setCategory] = useState("all");
  const addItem = useCartStore((s) => s.addItem);

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category));
    return Array.from(cats);
  }, [products]);

  const filtered = useMemo(
    () => (category === "all" ? products : products.filter((p) => p.category === category)),
    [products, category]
  );

  function handleAddToCart(p: Product) {
    addItem({
      id: p.id,
      name: p.name,
      price_cents: p.price_cents,
      currency: "EUR",
      image_url: p.image_url,
    });
    toast.success(`${p.name} added to cart`);
  }

  return (
    <div className="space-y-8">
      {/* Category tabs */}
      <Tabs value={category} onValueChange={setCategory}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          {categories.map((c) => (
            <TabsTrigger key={c} value={c}>
              {CATEGORY_LABELS[c] ?? c}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <Package className="size-10 text-muted-foreground opacity-40" />
          <p className="text-muted-foreground">No products in this category yet</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="group flex flex-col rounded-xl border bg-card transition-shadow hover:shadow-md"
            >
              <Link href={`/shop/${p.id}`} className="block">
                {/* Product image */}
                <div className="relative aspect-square overflow-hidden rounded-t-xl bg-muted">
                  {p.image_url ? (
                    <Image
                      src={p.image_url}
                      alt={p.name}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package className="size-12 text-muted-foreground opacity-30" />
                    </div>
                  )}
                  {p.stock === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                      <Badge variant="secondary">Out of Stock</Badge>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <p className="text-xs text-muted-foreground">
                    {CATEGORY_LABELS[p.category] ?? p.category}
                  </p>
                  <p className="mt-0.5 font-semibold leading-tight">{p.name}</p>
                  {p.condition && p.condition !== "na" && (
                    <span
                      className={cn(
                        "mt-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                        CONDITION_COLORS[p.condition] ?? "bg-muted text-muted-foreground"
                      )}
                    >
                      <Star className="mr-1 size-2.5" />
                      {CONDITION_LABELS[p.condition]}
                    </span>
                  )}
                  <p className="mt-2 text-lg font-bold">
                    {formatCurrency(p.price_cents, "EUR")}
                  </p>
                </div>
              </Link>

              <div className="px-4 pb-4 mt-auto">
                <Button
                  className="w-full"
                  size="sm"
                  disabled={p.stock === 0}
                  onClick={() => handleAddToCart(p)}
                >
                  <ShoppingCart className="mr-1.5 size-4" />
                  {p.stock === 0 ? "Out of Stock" : "Add to Cart"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
