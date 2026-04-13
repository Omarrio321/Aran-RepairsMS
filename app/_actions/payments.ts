"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

const manualPaymentSchema = z.object({
  booking_id: z.string().uuid(),
  reference: z.string(),
  customer_name: z.string(),
  amount_cents: z.number().int().min(0),
  currency: z.string().default("EUR"),
  provider: z.enum(["cash", "card_terminal"]),
  notes: z.string().nullable().optional(),
});

export async function createManualPayment(
  data: unknown
): Promise<ActionResult<null>> {
  const parsed = manualPaymentSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const v = parsed.data;
  const supabase = await createClient(true);

  // Insert payment record
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: paymentError } = await (supabase as any).from("payments").insert({
    reference_id: v.booking_id,
    type: "booking",
    customer_name: v.customer_name,
    amount_cents: v.amount_cents,
    currency: v.currency,
    status: "success",
    provider: v.provider,
    notes: v.notes ?? null,
  });

  if (paymentError) return { data: null, error: paymentError.message };

  // Update booking payment status
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: bookingError } = await (supabase as any)
    .from("bookings")
    .update({ payment_status: "success", status: "paid" })
    .eq("id", v.booking_id);

  if (bookingError) return { data: null, error: bookingError.message };

  // Audit log
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("audit_logs").insert({
      actor_id: null,
      actor_name: "Admin",
      action: "payment.manual_recorded",
      entity_type: "bookings",
      entity_id: v.booking_id,
      details: { reference: v.reference, amount_cents: v.amount_cents, provider: v.provider },
    });
  } catch {
    // Non-blocking
  }

  revalidatePath("/admin/payments");
  revalidatePath("/admin/bookings");
  return { data: null, error: null };
}
