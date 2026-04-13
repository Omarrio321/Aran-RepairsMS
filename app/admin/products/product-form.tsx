"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createProduct, updateProduct } from "@/app/_actions/products";

const schema = z.object({
  sku: z.string().min(1, "SKU is required"),
  name: z.string().min(1, "Name is required"),
  category: z.enum(["refurbished_phone", "accessory", "audio", "power"]),
  brand: z.string().optional(),
  description: z.string().optional(),
  price_euros: z.coerce.number().min(0),
  stock: z.coerce.number().int().min(0),
  condition: z.enum(["like_new", "good", "fair", "na"]).optional(),
  status: z.enum(["active", "hidden"]),
  image_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type FormValues = z.output<typeof schema>;

type ExistingProduct = {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string | null;
  description: string | null;
  price_cents: number;
  stock: number;
  condition: string | null;
  status: string;
  image_url: string | null;
};

export function ProductForm({ product }: { product?: ExistingProduct }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEdit = !!product;

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: {
      sku: product?.sku ?? "",
      name: product?.name ?? "",
      category: (product?.category as FormValues["category"]) ?? "accessory",
      brand: product?.brand ?? "",
      description: product?.description ?? "",
      price_euros: product ? product.price_cents / 100 : 0,
      stock: product?.stock ?? 0,
      condition: (product?.condition as FormValues["condition"]) ?? "na",
      status: (product?.status as "active" | "hidden") ?? "active",
      image_url: product?.image_url ?? "",
    },
  });

  function onSubmit(values: FormValues) {
    const payload = {
      ...values,
      price_cents: Math.round(values.price_euros * 100),
      brand: values.brand || null,
      description: values.description || null,
      condition: values.condition ?? "na",
      image_url: values.image_url || null,
    };

    startTransition(async () => {
      const result = isEdit
        ? await updateProduct(product!.id, payload)
        : await createProduct(payload);

      if (result.error) {
        toast.error("Failed to save product");
        return;
      }

      toast.success(isEdit ? "Product updated" : "Product created");
      router.push("/admin/products");
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={form.control} name="sku" render={({ field }) => (
            <FormItem>
              <FormLabel>SKU *</FormLabel>
              <FormControl><Input placeholder="REF-IP15-001" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel>Name *</FormLabel>
              <FormControl><Input placeholder="iPhone 15 Pro 256GB" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormLabel>Category *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="refurbished_phone">Refurbished Phone</SelectItem>
                  <SelectItem value="accessory">Accessory</SelectItem>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="power">Power</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="brand" render={({ field }) => (
            <FormItem>
              <FormLabel>Brand</FormLabel>
              <FormControl><Input placeholder="Apple" {...field} value={field.value ?? ""} /></FormControl>
            </FormItem>
          )} />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField control={form.control} name="price_euros" render={({ field }) => (
            <FormItem>
              <FormLabel>Price (€) *</FormLabel>
              <FormControl><Input type="number" min={0} step={0.01} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="stock" render={({ field }) => (
            <FormItem>
              <FormLabel>Stock *</FormLabel>
              <FormControl><Input type="number" min={0} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="condition" render={({ field }) => (
            <FormItem>
              <FormLabel>Condition</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="like_new">Like New</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                  <SelectItem value="na">N/A</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />
        </div>

        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Textarea rows={3} className="resize-none" {...field} value={field.value ?? ""} />
            </FormControl>
          </FormItem>
        )} />

        <FormField control={form.control} name="image_url" render={({ field }) => (
          <FormItem>
            <FormLabel>Image URL</FormLabel>
            <FormControl><Input placeholder="https://..." {...field} value={field.value ?? ""} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="status" render={({ field }) => (
          <FormItem className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <FormLabel className="text-base">Active</FormLabel>
              <p className="text-sm text-muted-foreground">Show product in the shop</p>
            </div>
            <FormControl>
              <Switch
                checked={field.value === "active"}
                onCheckedChange={(v) => field.onChange(v ? "active" : "hidden")}
              />
            </FormControl>
          </FormItem>
        )} />

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            {isEdit ? "Save Changes" : "Create Product"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
