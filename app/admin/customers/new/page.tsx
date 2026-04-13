import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CustomerForm } from "../customer-form";

export const metadata: Metadata = { title: "New Customer — Aran Repairs Admin" };

export default function NewCustomerPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/customers"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Customers
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="font-semibold">New Customer</span>
      </div>

      <div className="max-w-xl">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">New Customer</h1>
        <CustomerForm />
      </div>
    </div>
  );
}
