"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

// ─── Schemas ──────────────────────────────────────────────────────────────────

const customerSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(7, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email").or(z.literal("")).nullable().optional(),
  address_line: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  postal_code: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

const deviceSchema = z.object({
  customer_id: z.string().uuid(),
  brand_id: z.string().uuid("Select a brand"),
  model_id: z.string().uuid("Select a model"),
  serial_number: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  condition_notes: z.string().nullable().optional(),
  nickname: z.string().nullable().optional(),
});

// ─── Customer Actions ─────────────────────────────────────────────────────────

export async function createCustomer(
  data: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = customerSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  const payload = { ...parsed.data, email: parsed.data.email || null };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("customers")
    .insert(payload)
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/customers");
  return { data: { id: row.id }, error: null };
}

export async function updateCustomer(
  id: string,
  data: unknown
): Promise<ActionResult<null>> {
  const parsed = customerSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  const payload = { ...parsed.data, email: parsed.data.email || null };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("customers")
    .update(payload)
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath(`/admin/customers/${id}`);
  revalidatePath("/admin/customers");
  return { data: null, error: null };
}

export async function searchCustomers(
  query: string
): Promise<
  ActionResult<
    Array<{
      id: string;
      full_name: string;
      phone: string;
      email: string | null;
    }>
  >
> {
  if (!query || query.length < 2) return { data: [], error: null };

  const supabase = await createClient(true);
  const q = `%${query}%`;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("customers")
    .select("id, full_name, phone, email")
    .or(`full_name.ilike.${q},phone.ilike.${q},email.ilike.${q}`)
    .limit(10);

  if (error) return { data: null, error: error.message };
  return { data: data ?? [], error: null };
}

// ─── Device Actions ───────────────────────────────────────────────────────────

export async function addDeviceToCustomer(
  data: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = deviceSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("customer_devices")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };
  revalidatePath(`/admin/customers/${parsed.data.customer_id}`);
  revalidatePath("/admin/devices");
  return { data: { id: row.id }, error: null };
}

export async function updateDevice(
  id: string,
  data: unknown
): Promise<ActionResult<null>> {
  const parsed = deviceSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("customer_devices")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath(`/admin/customers/${parsed.data.customer_id}`);
  revalidatePath("/admin/devices");
  return { data: null, error: null };
}

export async function deleteDevice(
  id: string,
  customerId: string
): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("customer_devices")
    .delete()
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath(`/admin/customers/${customerId}`);
  revalidatePath("/admin/devices");
  return { data: null, error: null };
}
