"use client";

import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/cart-store";

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    price_cents: number;
    image_url: string | null;
    stock: number;
  };
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const addItem = useCartStore((s) => s.addItem);

  function handleAdd() {
    addItem({
      id: product.id,
      name: product.name,
      price_cents: product.price_cents,
      currency: "EUR",
      image_url: product.image_url,
    });
    toast.success("Added to cart");
  }

  return (
    <Button size="lg" className="w-full" disabled={product.stock === 0} onClick={handleAdd}>
      <ShoppingCart className="mr-2 size-5" />
      {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
    </Button>
  );
}
