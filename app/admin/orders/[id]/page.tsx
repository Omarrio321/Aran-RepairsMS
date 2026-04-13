import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { OrderStatusControl } from "./order-status-control";

export const metadata: Metadata = { title: "Order Detail — Aran Repairs Admin" };

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: order } = await (supabase as any)
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_email, address_line, city, postal_code, total_cents, status, stripe_payment_intent_id, created_at, updated_at, order_items(product_name_snapshot, unit_price_cents, quantity)"
    )
    .eq("id", id)
    .single();

  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/orders" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Orders
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="font-mono font-semibold">{order.order_number}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Items */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="size-4" /> Order Items
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {(order.order_items as Array<{
                  product_name_snapshot: string;
                  unit_price_cents: number;
                  quantity: number;
                }>).map((item, i) => (
                  <div key={i} className="flex items-center justify-between px-6 py-3 text-sm">
                    <div>
                      <p className="font-medium">{item.product_name_snapshot}</p>
                      <p className="text-xs text-muted-foreground">× {item.quantity}</p>
                    </div>
                    <span className="font-medium">
                      {formatCurrency(item.unit_price_cents * item.quantity, "EUR")}
                    </span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="flex items-center justify-between px-6 py-3 font-semibold">
                <span>Total</span>
                <span>{formatCurrency(order.total_cents, "EUR")}</span>
              </div>
            </CardContent>
          </Card>

          {/* Customer */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Customer & Delivery</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{order.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <a href={`mailto:${order.customer_email}`} className="font-medium hover:underline">
                  {order.customer_email}
                </a>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Address</span>
                <span className="text-right font-medium">
                  {order.address_line}, {order.postal_code} {order.city}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Status control */}
          <OrderStatusControl orderId={id} currentStatus={order.status} />
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="divide-y p-0">
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Order Number</p>
                <p className="mt-1 font-mono font-semibold">{order.order_number}</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="mt-1 text-sm">{formatDateTime(order.created_at)}</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="mt-1 text-sm">{formatDateTime(order.updated_at)}</p>
              </div>
              {order.stripe_payment_intent_id && (
                <div className="px-4 py-3">
                  <p className="text-xs text-muted-foreground">Stripe PI</p>
                  <p className="mt-1 font-mono text-xs truncate">{order.stripe_payment_intent_id}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
