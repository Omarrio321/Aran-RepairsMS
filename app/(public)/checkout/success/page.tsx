import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Order Confirmed — Aran Repairs" };

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: orderNumber } = await searchParams;
  if (!orderNumber) notFound();

  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: order } = await (supabase as any)
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_email, address_line, city, postal_code, total_cents, status, created_at, order_items(product_name_snapshot, unit_price_cents, quantity)"
    )
    .eq("order_number", orderNumber)
    .single();

  if (!order) notFound();

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950">
          <CheckCircle className="size-8 text-emerald-600" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Order Confirmed!</h1>
        <p className="mt-2 text-muted-foreground">
          Thanks, {order.customer_name}! We&apos;ll email your confirmation to{" "}
          <strong>{order.customer_email}</strong>.
        </p>
        <p className="mt-2 font-mono text-sm font-semibold text-muted-foreground">
          {order.order_number}
        </p>
      </div>

      <Card className="mb-6">
        <CardContent className="p-0">
          <div className="px-5 py-3 border-b">
            <div className="flex items-center gap-2">
              <Package className="size-4 text-primary" />
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Items Ordered
              </p>
            </div>
          </div>
          <div className="divide-y">
            {(
              order.order_items as Array<{
                product_name_snapshot: string;
                unit_price_cents: number;
                quantity: number;
              }>
            ).map((item, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3 text-sm">
                <div>
                  <p>{item.product_name_snapshot}</p>
                  <p className="text-xs text-muted-foreground">× {item.quantity}</p>
                </div>
                <span className="font-medium">
                  {formatCurrency(item.unit_price_cents * item.quantity, "EUR")}
                </span>
              </div>
            ))}
          </div>
          <Separator />
          <div className="flex items-center justify-between px-5 py-3 font-semibold">
            <span>Total</span>
            <span>{formatCurrency(order.total_cents, "EUR")}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="p-5 text-sm">
          <p className="font-medium mb-1">Delivery Address</p>
          <p className="text-muted-foreground">
            {order.address_line}, {order.postal_code} {order.city}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Ordered {formatDateTime(order.created_at)}
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <Button asChild size="lg">
          <Link href="/shop">
            Continue Shopping <ArrowRight className="ml-2 size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </div>
  );
}
