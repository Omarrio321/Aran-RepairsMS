"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

// ─── Schema ───────────────────────────────────────────────────────────────────

const bookingItemSchema = z.object({
  repair_type_id: z.string().uuid(),
  repair_name_snapshot: z.string(),
  price_cents: z.number().int().min(0),
});

export const createBookingSchema = z.object({
  model_id: z.string().uuid("Select a model"),
  model_name_snapshot: z.string().min(1),
  brand_name_snapshot: z.string().min(1),
  items: z.array(bookingItemSchema).min(1, "Select at least one repair"),
  service_method: z.enum(["drop_off", "pickup", "courier"]),
  scheduled_at: z.string().nullable().optional(),
  customer_name: z.string().min(2, "Enter your full name"),
  phone: z.string().min(7, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email").nullable().optional().or(z.literal("")),
  notes: z.string().nullable().optional(),
  // Optional — if the booking is linked to an existing customer/device
  customer_id: z.string().uuid().nullable().optional(),
  customer_device_id: z.string().uuid().nullable().optional(),
  source: z.enum(["website", "admin"]).default("website"),
  created_by: z.string().uuid().nullable().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

// ─── Create Booking ───────────────────────────────────────────────────────────

export async function createBooking(
  data: unknown
): Promise<ActionResult<{ reference: string; booking_id: string }>> {
  const parsed = createBookingSchema.safeParse(data);
  if (!parsed.success) {
    return { data: null, error: parsed.error.flatten().fieldErrors as string };
  }

  const v = parsed.data;
  const totalCents = v.items.reduce((sum, item) => sum + item.price_cents, 0);

  // Use service role for guest writes (bypasses RLS)
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rows, error } = await (supabase as any).rpc("create_booking_with_items", {
    p_customer_id: v.customer_id ?? null,
    p_customer_device_id: v.customer_device_id ?? null,
    p_customer_name: v.customer_name,
    p_phone: v.phone,
    p_email: v.email || null,
    p_model_id: v.model_id,
    p_model_name_snapshot: v.model_name_snapshot,
    p_brand_name_snapshot: v.brand_name_snapshot,
    p_total_cents: totalCents,
    p_currency: "EUR",
    p_service_method: v.service_method,
    p_scheduled_at: v.scheduled_at ?? null,
    p_source: v.source,
    p_created_by: v.created_by ?? null,
    p_items: v.items,
  });

  if (error) return { data: null, error: error.message };

  const result = rows?.[0] as { booking_id: string; reference: string } | undefined;
  if (!result) return { data: null, error: "Booking creation failed" };

  // Write audit log (non-blocking)
  void writeAuditLog({
    actor_id: v.created_by ?? null,
    actor_name: v.source === "admin" ? "Admin" : v.customer_name,
    action: "booking.created",
    entity_type: "bookings",
    entity_id: result.booking_id,
    details: { reference: result.reference, source: v.source, total_cents: totalCents },
  });

  revalidatePath("/admin/bookings");

  return { data: { reference: result.reference, booking_id: result.booking_id }, error: null };
}

// ─── Update Booking Status ────────────────────────────────────────────────────

export async function updateBookingStatus(
  id: string,
  status: string,
  actorName: string
): Promise<ActionResult<null>> {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("bookings")
    .update({ status })
    .eq("id", id);

  if (error) return { data: null, error: error.message };

  void writeAuditLog({
    actor_id: null,
    actor_name: actorName,
    action: "booking.status_updated",
    entity_type: "bookings",
    entity_id: id,
    details: { new_status: status },
  });

  revalidatePath(`/admin/bookings/${id}`);
  revalidatePath("/admin/bookings");
  return { data: null, error: null };
}

// ─── Update Booking Notes ─────────────────────────────────────────────────────

export async function updateBookingNotes(
  id: string,
  internal_notes: string
): Promise<ActionResult<null>> {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("bookings")
    .update({ internal_notes })
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath(`/admin/bookings/${id}`);
  return { data: null, error: null };
}

// ─── Audit Log Helper ─────────────────────────────────────────────────────────

async function writeAuditLog(entry: {
  actor_id: string | null;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details?: Record<string, unknown>;
}) {
  try {
    const supabase = await createClient(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("audit_logs").insert(entry);
  } catch {
    // Non-blocking — log failure silently
  }
}
