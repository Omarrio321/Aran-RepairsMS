"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

const createUserSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["admin", "staff", "read_only"]),
});

export async function createStaffUser(data: unknown): Promise<ActionResult<null>> {
  const parsed = createUserSchema.safeParse(data);
  if (!parsed.success) return { data: null, error: parsed.error.flatten().fieldErrors as string };

  const supabase = await createClient(true);

  // Create auth user using admin API
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: userData, error: authError } = await (supabase.auth as any).admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });

  if (authError) return { data: null, error: authError.message };

  // Insert profile row
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: profileError } = await (supabase as any).from("profiles").insert({
    id: userData.user.id,
    full_name: parsed.data.full_name,
    role: parsed.data.role,
    active: true,
  });

  if (profileError) {
    // Best-effort cleanup
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.auth as any).admin.deleteUser(userData.user.id);
    return { data: null, error: profileError.message };
  }

  revalidatePath("/admin/users");
  return { data: null, error: null };
}
