"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

// ─── Device Types ───────────────────────────────────────────────────────────

const deviceTypeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, or hyphens"),
  icon: z.string().min(1, "Icon is required"),
  sort_order: z.coerce.number().int().min(0),
});

export async function createDeviceType(
  data: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = deviceTypeSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("device_types")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: { id: row.id }, error: null };
}

export async function updateDeviceType(
  id: string,
  data: unknown
): Promise<ActionResult<null>> {
  const parsed = deviceTypeSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("device_types")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}

export async function deleteDeviceType(id: string): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("device_types")
    .delete()
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}

// ─── Brands ─────────────────────────────────────────────────────────────────

const brandSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, or hyphens"),
  device_type_id: z.string().uuid("Select a device type"),
  logo_url: z.string().url("Must be a valid URL").nullable().optional(),
});

export async function createBrand(data: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = brandSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("brands")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: { id: row.id }, error: null };
}

export async function updateBrand(id: string, data: unknown): Promise<ActionResult<null>> {
  const parsed = brandSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("brands")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}

export async function deleteBrand(id: string): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("brands")
    .delete()
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}

// ─── Models ─────────────────────────────────────────────────────────────────

const modelSchema = z.object({
  name: z.string().min(1, "Name is required"),
  brand_id: z.string().uuid("Select a brand"),
  release_year: z.coerce.number().int().min(2000).max(2030).nullable().optional(),
  image_url: z.string().url("Must be a valid URL").nullable().optional(),
  active: z.boolean().default(true),
});

export async function createModel(data: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = modelSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("models")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: { id: row.id }, error: null };
}

export async function updateModel(id: string, data: unknown): Promise<ActionResult<null>> {
  const parsed = modelSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("models")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}

export async function deleteModel(id: string): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("models")
    .delete()
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}

// ─── Repair Types ────────────────────────────────────────────────────────────

const repairTypeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().nullable().optional(),
  base_duration_minutes: z.coerce.number().int().min(5, "Minimum 5 minutes"),
  icon: z.string().nullable().optional(),
});

export async function createRepairType(data: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = repairTypeSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("repair_types")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  return { data: { id: row.id }, error: null };
}

export async function updateRepairType(
  id: string,
  data: unknown
): Promise<ActionResult<null>> {
  const parsed = repairTypeSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("repair_types")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  return { data: null, error: null };
}

export async function deleteRepairType(id: string): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("repair_types")
    .delete()
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  return { data: null, error: null };
}

// ─── Pricing ─────────────────────────────────────────────────────────────────

const priceSchema = z.object({
  model_id: z.string().uuid("Select a model"),
  repair_type_id: z.string().uuid("Select a repair type"),
  price_cents: z.coerce
    .number()
    .int()
    .min(0, "Price must be 0 or more"),
  currency: z.string().default("EUR"),
  active: z.boolean().default(true),
});

export async function upsertPrice(data: unknown): Promise<ActionResult<null>> {
  const parsed = priceSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("model_repair_prices")
    .upsert(parsed.data, { onConflict: "model_id,repair_type_id" });

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}

export async function updatePrice(
  id: string,
  data: { price_cents: number; active: boolean }
): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("model_repair_prices")
    .update(data)
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}

export async function deletePrice(id: string): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("model_repair_prices")
    .delete()
    .eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/catalog");
  revalidatePath("/repairs");
  return { data: null, error: null };
}
