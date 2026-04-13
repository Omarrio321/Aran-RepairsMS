"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

const checkoutSchema = z.object({
  customer_name: z.string().min(2, "Name is required"),
  customer_email: z.string().email("Enter a valid email"),
  address_line: z.string().min(3, "Address is required"),
  city: z.string().min(2, "City is required"),
  postal_code: z.string().min(4, "Postal code is required"),
  items: z.array(
    z.object({
      product_id: z.string().uuid(),
      product_name_snapshot: z.string(),
      unit_price_cents: z.number().int().min(0),
      quantity: z.number().int().min(1),
    })
  ).min(1, "Cart is empty"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export async function createStripeCheckoutSession(
  data: unknown
): Promise<ActionResult<{ url: string }>> {
  const parsed = checkoutSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const v = parsed.data;
  const totalCents = v.items.reduce(
    (sum, i) => sum + i.unit_price_cents * i.quantity,
    0
  );

  const supabase = await createClient(true);

  // Create the order in the database first
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: order, error: orderError } = await (supabase as any)
    .from("orders")
    .insert({
      customer_name: v.customer_name,
      customer_email: v.customer_email,
      address_line: v.address_line,
      city: v.city,
      postal_code: v.postal_code,
      total_cents: totalCents,
      status: "processing",
    })
    .select("id, order_number")
    .single();

  if (orderError) return { data: null, error: orderError.message };

  // Insert order items
  const orderItems = v.items.map((i) => ({
    order_id: order.id,
    product_id: i.product_id,
    product_name_snapshot: i.product_name_snapshot,
    unit_price_cents: i.unit_price_cents,
    quantity: i.quantity,
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: itemsError } = await (supabase as any).from("order_items").insert(orderItems);
  if (itemsError) return { data: null, error: itemsError.message };

  // Create Stripe Checkout Session
  try {
    const stripe = (await import("@/lib/stripe")).stripe;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: v.customer_email,
      line_items: v.items.map((i) => ({
        price_data: {
          currency: "eur",
          product_data: { name: i.product_name_snapshot },
          unit_amount: i.unit_price_cents,
        },
        quantity: i.quantity,
      })),
      metadata: { order_id: order.id, order_number: order.order_number },
      success_url: `${appUrl}/checkout/success?order=${order.order_number}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout`,
    });

    // Store the session ID on the order
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from("orders")
      .update({ stripe_payment_intent_id: session.payment_intent as string ?? session.id })
      .eq("id", order.id);

    return { data: { url: session.url! }, error: null };
  } catch (err) {
    return { data: null, error: (err as Error).message };
  }
}

export async function updateOrderStatus(
  id: string,
  status: string
): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("orders").update({ status }).eq("id", id);
  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  return { data: null, error: null };
}
