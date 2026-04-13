"use client";

import { ShoppingCart, Trash2, Plus, Minus } from "lucide-react";
import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/lib/cart-store";
import { formatCurrency } from "@/lib/utils";

export function CartSheet() {
  const { items, removeItem, updateQuantity, totalCents, totalItems } = useCartStore();
  const count = totalItems();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className="relative flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors cursor-pointer">
          <ShoppingCart className="size-5" />
          {count > 0 && (
            <Badge className="absolute -right-2 -top-2 size-4 items-center justify-center rounded-full p-0 text-[10px]">
              {count > 9 ? "9+" : count}
            </Badge>
          )}
          <span className="hidden sm:inline">Cart</span>
        </button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Cart ({count})</SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <ShoppingCart className="size-12 text-muted-foreground opacity-30" />
            <p className="text-muted-foreground">Your cart is empty</p>
            <Link href="/shop">
              <Button variant="outline" size="sm">Browse Shop</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground overflow-hidden">
                    {item.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      item.name[0]
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-sm font-semibold">
                      {formatCurrency(item.price_cents * item.quantity, item.currency)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="flex size-7 items-center justify-center rounded-md border hover:bg-muted cursor-pointer"
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="w-6 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="flex size-7 items-center justify-center rounded-md border hover:bg-muted cursor-pointer"
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">{formatCurrency(totalCents(), "EUR")}</span>
              </div>
              <Separator />
              <Link href="/checkout" className="block">
                <Button className="w-full" size="lg">
                  Checkout
                </Button>
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
