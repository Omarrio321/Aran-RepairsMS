import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CustomersTable } from "./customers-table";

export const metadata: Metadata = { title: "Customers — Aran Repairs Admin" };

export default async function CustomersPage() {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: customers } = await (supabase as any)
    .from("customers")
    .select("id, full_name, phone, email, city, created_at")
    .order("created_at", { ascending: false })
    .limit(300);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {customers?.length ?? 0} customer{(customers?.length ?? 0) !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/admin/customers/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          + New Customer
        </Link>
      </div>

      <CustomersTable customers={customers ?? []} />
    </div>
  );
}
