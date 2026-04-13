"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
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
import { formatCurrency } from "@/lib/utils";
import { createBooking } from "@/app/_actions/bookings";
import { cn } from "@/lib/utils";

type Brand = { id: string; name: string; device_type_id: string };
type Model = { id: string; name: string; brand_id: string };
type RepairType = { id: string; name: string; base_duration_minutes: number };
type Price = { id: string; model_id: string; repair_type_id: string; price_cents: number; currency: string };

interface AdminBookingFormProps {
  brands: Brand[];
  models: Model[];
  repairTypes: RepairType[];
  prices: Price[];
}

const schema = z.object({
  brand_id: z.string().uuid("Select a brand"),
  model_id: z.string().uuid("Select a model"),
  service_method: z.enum(["drop_off", "pickup", "courier"]),
  scheduled_at: z.string().optional(),
  customer_name: z.string().min(2, "Enter customer name"),
  phone: z.string().min(7, "Enter phone number"),
  email: z.string().email("Enter valid email").or(z.literal("")),
  internal_notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function AdminBookingForm({ brands, models, repairTypes, prices }: AdminBookingFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedRepairs, setSelectedRepairs] = useState<Set<string>>(new Set());

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      brand_id: "",
      model_id: "",
      service_method: "drop_off",
      scheduled_at: "",
      customer_name: "",
      phone: "",
      email: "",
      internal_notes: "",
    },
  });

  const brandId = form.watch("brand_id");
  const modelId = form.watch("model_id");

  const filteredModels = useMemo(
    () => models.filter((m) => m.brand_id === brandId),
    [models, brandId]
  );

  const availablePrices = useMemo(
    () => prices.filter((p) => p.model_id === modelId),
    [prices, modelId]
  );

  const selectedPrices = useMemo(
    () => availablePrices.filter((p) => selectedRepairs.has(p.repair_type_id)),
    [availablePrices, selectedRepairs]
  );

  const totalCents = selectedPrices.reduce((sum, p) => sum + p.price_cents, 0);

  function toggleRepair(repairTypeId: string) {
    setSelectedRepairs((prev) => {
      const next = new Set(prev);
      if (next.has(repairTypeId)) next.delete(repairTypeId);
      else next.add(repairTypeId);
      return next;
    });
  }

  // Reset repairs when model changes
  function handleModelChange(val: string) {
    form.setValue("model_id", val);
    setSelectedRepairs(new Set());
  }

  function onSubmit(values: FormValues) {
    if (selectedRepairs.size === 0) {
      toast.error("Select at least one repair");
      return;
    }

    const selectedModel = models.find((m) => m.id === values.model_id);
    const selectedBrand = brands.find((b) => b.id === values.brand_id);
    if (!selectedModel || !selectedBrand) return;

    const items = selectedPrices.map((p) => {
      const rt = repairTypes.find((r) => r.id === p.repair_type_id);
      return {
        repair_type_id: p.repair_type_id,
        repair_name_snapshot: rt?.name ?? "Repair",
        price_cents: p.price_cents,
      };
    });

    startTransition(async () => {
      const result = await createBooking({
        model_id: values.model_id,
        model_name_snapshot: selectedModel.name,
        brand_name_snapshot: selectedBrand.name,
        items,
        service_method: values.service_method,
        scheduled_at: values.scheduled_at || null,
        customer_name: values.customer_name,
        phone: values.phone,
        email: values.email || null,
        notes: values.internal_notes || null,
        source: "admin",
      });

      if (result.error) {
        toast.error("Failed to create booking");
        return;
      }

      toast.success(`Booking ${result.data!.reference} created`);
      router.push(`/admin/bookings/${result.data!.booking_id}`);
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Device selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Device</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="brand_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <Select
                      onValueChange={(v) => {
                        field.onChange(v);
                        form.setValue("model_id", "");
                        setSelectedRepairs(new Set());
                      }}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select brand" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {brands.map((b) => (
                          <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="model_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model</FormLabel>
                    <Select
                      onValueChange={handleModelChange}
                      value={field.value}
                      disabled={!brandId}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={brandId ? "Select model" : "Select brand first"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="max-h-56">
                        {filteredModels.map((m) => (
                          <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Customer details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="customer_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl><Input placeholder="Jan de Vries" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone *</FormLabel>
                      <FormControl><Input placeholder="+31 6 12345678" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl><Input placeholder="jan@example.com" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Repair selection */}
        {modelId && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Repairs</CardTitle>
            </CardHeader>
            <CardContent>
              {availablePrices.length === 0 ? (
                <p className="text-sm text-muted-foreground">No prices configured for this model.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {availablePrices.map((price) => {
                    const rt = repairTypes.find((r) => r.id === price.repair_type_id);
                    if (!rt) return null;
                    const checked = selectedRepairs.has(rt.id);
                    return (
                      <label
                        key={price.id}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
                          checked ? "border-blue-600 bg-blue-50 dark:bg-blue-950/30" : "hover:bg-muted/50"
                        )}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleRepair(rt.id)}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{rt.name}</p>
                          <Badge variant="secondary" className="mt-0.5 gap-1 text-xs">
                            <Clock className="size-2.5" /> {rt.base_duration_minutes} min
                          </Badge>
                        </div>
                        <span className="text-sm font-semibold whitespace-nowrap">
                          {formatCurrency(price.price_cents, price.currency)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
              {selectedRepairs.size > 0 && (
                <div className="mt-3 flex items-center justify-between rounded-lg bg-muted/50 px-4 py-2.5 text-sm">
                  <span className="text-muted-foreground">
                    {selectedRepairs.size} repair{selectedRepairs.size > 1 ? "s" : ""}
                  </span>
                  <span className="font-semibold">{formatCurrency(totalCents, "EUR")}</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Service details */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Service</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="service_method"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Service Method</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="drop_off">Drop-off</SelectItem>
                        <SelectItem value="pickup">Pickup</SelectItem>
                        <SelectItem value="courier">Courier</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="scheduled_at"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Scheduled Date (optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        min={new Date().toISOString().split("T")[0]}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Internal Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="internal_notes"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        rows={5}
                        placeholder="Notes visible only to staff..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/bookings")}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending || selectedRepairs.size === 0}>
            {isPending ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Check className="mr-2 size-4" />
            )}
            Create Booking
          </Button>
        </div>
      </form>
    </Form>
  );
}
