import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "New Product — Aran Repairs Admin" };

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/products" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Products
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="font-semibold">New Product</span>
      </div>

      <div className="max-w-xl">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Add Product</h1>
        <ProductForm />
      </div>
    </div>
  );
}
