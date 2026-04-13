import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CustomerForm } from "../../customer-form";

export const metadata: Metadata = { title: "Edit Customer — Aran Repairs Admin" };

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: customer } = await (supabase as any)
    .from("customers")
    .select("*")
    .eq("id", id)
    .single();

  if (!customer) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/customers/${id}`}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> {customer.full_name}
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="font-semibold">Edit</span>
      </div>

      <div className="max-w-xl">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Edit Customer</h1>
        <CustomerForm customer={customer} />
      </div>
    </div>
  );
}
