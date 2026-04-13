"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

const productSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  name: z.string().min(1, "Name is required"),
  category: z.enum(["refurbished_phone", "accessory", "audio", "power"]),
  brand: z.string().nullable().optional(),
  model: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  price_cents: z.coerce.number().int().min(0),
  stock: z.coerce.number().int().min(0),
  condition: z.enum(["like_new", "good", "fair", "na"]).nullable().optional(),
  status: z.enum(["active", "hidden"]).default("active"),
  image_url: z.string().url("Must be a valid URL").nullable().optional().or(z.literal("")),
});

export async function createProduct(data: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = productSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const payload = { ...parsed.data, image_url: parsed.data.image_url || null };
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("products")
    .insert(payload)
    .select("id")
    .single();

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { data: { id: row.id }, error: null };
}

export async function updateProduct(id: string, data: unknown): Promise<ActionResult<null>> {
  const parsed = productSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const payload = { ...parsed.data, image_url: parsed.data.image_url || null };
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("products").update(payload).eq("id", id);

  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/shop");
  return { data: null, error: null };
}

export async function deleteProduct(id: string): Promise<ActionResult<null>> {
  const supabase = await createClient(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from("products").delete().eq("id", id);
  if (error) return { data: null, error: error.message };
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { data: null, error: null };
}
