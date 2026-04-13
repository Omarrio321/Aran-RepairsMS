"use client";

import { useTransition } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, ShoppingCart, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useCartStore } from "@/lib/cart-store";
import { formatCurrency } from "@/lib/utils";
import { createStripeCheckoutSession } from "@/app/_actions/orders";

const schema = z.object({
  customer_name: z.string().min(2, "Name is required"),
  customer_email: z.string().email("Enter a valid email"),
  address_line: z.string().min(3, "Address is required"),
  city: z.string().min(2, "City is required"),
  postal_code: z.string().min(4, "Postal code is required"),
});

type FormValues = z.infer<typeof schema>;

export function CheckoutForm() {
  const [isPending, startTransition] = useTransition();
  const { items, totalCents, clearCart } = useCartStore();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customer_name: "",
      customer_email: "",
      address_line: "",
      city: "",
      postal_code: "",
    },
  });

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <ShoppingCart className="size-12 text-muted-foreground opacity-30" />
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Link href="/shop">
          <Button variant="outline">Browse Shop</Button>
        </Link>
      </div>
    );
  }

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await createStripeCheckoutSession({
        ...values,
        items: items.map((item) => ({
          product_id: item.id,
          product_name_snapshot: item.name,
          unit_price_cents: item.price_cents,
          quantity: item.quantity,
        })),
      });

      if (result.error) {
        toast.error("Checkout failed. Please try again.");
        return;
      }

      clearCart();
      window.location.href = result.data!.url;
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      {/* Form */}
      <div className="lg:col-span-3">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Contact Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="customer_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Jan de Vries" autoComplete="name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customer_email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email *</FormLabel>
                      <FormControl>
                        <Input placeholder="jan@example.com" autoComplete="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Delivery Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="address_line"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street Address *</FormLabel>
                      <FormControl>
                        <Input placeholder="Hoofdstraat 1" autoComplete="street-address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="postal_code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Postal Code *</FormLabel>
                        <FormControl>
                          <Input placeholder="3762 AA" autoComplete="postal-code" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City *</FormLabel>
                        <FormControl>
                          <Input placeholder="Soest" autoComplete="address-level2" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <Button type="submit" size="lg" className="w-full" disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Lock className="mr-2 size-4" />
              )}
              Pay {formatCurrency(totalCents(), "EUR")} — Secure Checkout
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Powered by Stripe. Your payment info is never stored on our servers.
            </p>
          </form>
        </Form>
      </div>

      {/* Order summary */}
      <div className="lg:col-span-2">
        <Card className="sticky top-4">
          <CardHeader>
            <CardTitle className="text-base">Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">× {item.quantity}</p>
                </div>
                <span className="font-medium">
                  {formatCurrency(item.price_cents * item.quantity, item.currency)}
                </span>
              </div>
            ))}
            <Separator />
            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span>{formatCurrency(totalCents(), "EUR")}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
