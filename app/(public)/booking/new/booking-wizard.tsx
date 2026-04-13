"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import {
  Smartphone,
  Tablet,
  Laptop,
  Watch,
  Headphones,
  ChevronRight,
  ChevronLeft,
  Check,
  Clock,
  Truck,
  Package,
  MapPin,
  Loader2,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { formatCurrency } from "@/lib/utils";
import { createBooking } from "@/app/_actions/bookings";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type DeviceType = { id: string; name: string; slug: string; icon: string };
type Brand = { id: string; name: string; slug: string; device_type_id: string };
type Model = { id: string; name: string; brand_id: string; release_year: number | null };
type RepairType = { id: string; name: string; description: string | null; base_duration_minutes: number };
type Price = { id: string; model_id: string; repair_type_id: string; price_cents: number; currency: string };

interface BookingWizardProps {
  deviceTypes: DeviceType[];
  brands: Brand[];
  models: Model[];
  repairTypes: RepairType[];
  prices: Price[];
  preselectedModelId: string | null;
}

// ─── Step indicator ──────────────────────────────────────────────────────────

const STEPS = [
  { label: "Device" },
  { label: "Repairs" },
  { label: "Service" },
  { label: "Date" },
  { label: "Contact" },
  { label: "Review" },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="mb-8 flex items-center justify-between">
      {STEPS.map((step, i) => (
        <div key={step.label} className="flex flex-1 items-center">
          <div className="flex flex-col items-center gap-1">
            <div
              className={cn(
                "flex size-8 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                i < current
                  ? "bg-blue-600 text-white"
                  : i === current
                    ? "bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-900"
                    : "bg-muted text-muted-foreground"
              )}
            >
              {i < current ? <Check className="size-4" /> : i + 1}
            </div>
            <span
              className={cn(
                "hidden text-xs sm:block",
                i === current ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {step.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={cn(
                "mx-1 h-px flex-1 transition-colors sm:mx-2",
                i < current ? "bg-blue-600" : "bg-border"
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Device icon helper ───────────────────────────────────────────────────────

function DeviceIcon({ slug, className }: { slug: string; className?: string }) {
  const icons: Record<string, React.ReactNode> = {
    smartphone: <Smartphone className={className} />,
    tablet: <Tablet className={className} />,
    laptop: <Laptop className={className} />,
    smartwatch: <Watch className={className} />,
    earbuds: <Headphones className={className} />,
  };
  return <>{icons[slug] ?? <Smartphone className={className} />}</>;
}

// ─── Contact form schema ──────────────────────────────────────────────────────

const contactSchema = z.object({
  customer_name: z.string().min(2, "Enter your full name"),
  phone: z.string().min(7, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email address").or(z.literal("")),
  notes: z.string().optional(),
  terms: z.literal(true).refine((v) => v === true, "You must accept the terms"),
});

type ContactValues = z.infer<typeof contactSchema>;

// ─── Main Wizard ──────────────────────────────────────────────────────────────

export function BookingWizard({
  deviceTypes,
  brands,
  models,
  repairTypes,
  prices,
  preselectedModelId,
}: BookingWizardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Determine initial state from preselected model
  const preselectedModel = preselectedModelId
    ? models.find((m) => m.id === preselectedModelId)
    : null;
  const preselectedBrand = preselectedModel
    ? brands.find((b) => b.id === preselectedModel.brand_id)
    : null;
  const preselectedDeviceType = preselectedBrand
    ? deviceTypes.find((d) => d.id === preselectedBrand.device_type_id)
    : null;

  const [step, setStep] = useState(preselectedModelId ? 1 : 0);
  const [selectedDeviceType, setSelectedDeviceType] = useState<DeviceType | null>(
    preselectedDeviceType ?? null
  );
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(preselectedBrand ?? null);
  const [selectedModel, setSelectedModel] = useState<Model | null>(preselectedModel ?? null);
  const [selectedRepairs, setSelectedRepairs] = useState<Set<string>>(new Set());
  const [serviceMethod, setServiceMethod] = useState<"drop_off" | "pickup" | "courier">("drop_off");
  const [scheduledDate, setScheduledDate] = useState<string>("");

  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { customer_name: "", phone: "", email: "", notes: "", terms: undefined },
  });

  // Derived data
  const filteredBrands = useMemo(
    () => brands.filter((b) => b.device_type_id === selectedDeviceType?.id),
    [brands, selectedDeviceType]
  );

  const filteredModels = useMemo(
    () => models.filter((m) => m.brand_id === selectedBrand?.id),
    [models, selectedBrand]
  );

  const availablePrices = useMemo(
    () => prices.filter((p) => p.model_id === selectedModel?.id),
    [prices, selectedModel]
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

  function handleSubmit(values: ContactValues) {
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
        model_id: selectedModel.id,
        model_name_snapshot: selectedModel.name,
        brand_name_snapshot: selectedBrand.name,
        items,
        service_method: serviceMethod,
        scheduled_at: scheduledDate || null,
        customer_name: values.customer_name,
        phone: values.phone,
        email: values.email || null,
        notes: values.notes || null,
        source: "website",
      });

      if (result.error) {
        toast.error("Booking failed. Please try again.");
        return;
      }

      router.push(`/booking/confirmed/${result.data!.reference}`);
    });
  }

  // ─── Step 0: Select Device Type ──────────────────────────────────────────

  if (step === 0) {
    return (
      <div>
        <StepIndicator current={0} />
        <h2 className="mb-6 text-lg font-semibold">What type of device needs repair?</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {deviceTypes.map((dt) => (
            <button
              key={dt.id}
              onClick={() => {
                setSelectedDeviceType(dt);
                setSelectedBrand(null);
                setSelectedModel(null);
                setStep(0.5 as unknown as number);
              }}
              className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6 text-sm font-medium transition-all hover:border-blue-600 hover:shadow-md cursor-pointer"
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                <DeviceIcon slug={dt.slug} className="size-6 text-primary" />
              </div>
              {dt.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ─── Step 0.5: Select Brand ───────────────────────────────────────────────

  if ((step as unknown as number) === 0.5) {
    return (
      <div>
        <StepIndicator current={0} />
        <div className="mb-6 flex items-center gap-2">
          <button
            onClick={() => { setSelectedDeviceType(null); setStep(0); }}
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
          >
            <ChevronLeft className="size-4" /> {selectedDeviceType?.name}
          </button>
        </div>
        <h2 className="mb-6 text-lg font-semibold">Select the brand</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {filteredBrands.map((b) => (
            <button
              key={b.id}
              onClick={() => {
                setSelectedBrand(b);
                setSelectedModel(null);
                setStep(0.75 as unknown as number);
              }}
              className="flex items-center gap-3 rounded-xl border bg-card p-4 text-sm font-medium transition-all hover:border-blue-600 hover:shadow-md cursor-pointer"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-bold">
                {b.name[0]}
              </div>
              {b.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ─── Step 0.75: Select Model ──────────────────────────────────────────────

  if ((step as unknown as number) === 0.75) {
    return (
      <div>
        <StepIndicator current={0} />
        <div className="mb-6 flex items-center gap-2">
          <button
            onClick={() => { setSelectedBrand(null); setStep(0.5 as unknown as number); }}
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
          >
            <ChevronLeft className="size-4" /> {selectedBrand?.name}
          </button>
        </div>
        <h2 className="mb-6 text-lg font-semibold">Select your model</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {filteredModels.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setSelectedModel(m);
                setSelectedRepairs(new Set());
                setStep(1);
              }}
              className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm font-medium transition-all hover:border-blue-600 hover:shadow-md cursor-pointer"
            >
              <span>{m.name}</span>
              <div className="flex items-center gap-2">
                {m.release_year && (
                  <Badge variant="secondary" className="text-xs">{m.release_year}</Badge>
                )}
                <ChevronRight className="size-4 text-muted-foreground" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ─── Step 1: Select Repairs ───────────────────────────────────────────────

  if (step === 1) {
    return (
      <div>
        <StepIndicator current={1} />
        <div className="mb-1 flex items-center gap-2">
          <button
            onClick={() => setStep(preselectedModelId ? 1 : 0.75 as unknown as number)}
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
          >
            <ChevronLeft className="size-4" />
          </button>
          <h2 className="text-lg font-semibold">
            {selectedBrand?.name} {selectedModel?.name}
          </h2>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">Select the repairs you need</p>

        {availablePrices.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground text-sm">
              No prices listed for this model — contact us for a custom quote.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {availablePrices.map((price) => {
              const rt = repairTypes.find((r) => r.id === price.repair_type_id);
              if (!rt) return null;
              const checked = selectedRepairs.has(rt.id);
              return (
                <label
                  key={price.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-all",
                    checked
                      ? "border-blue-600 bg-blue-50 dark:bg-blue-950/30"
                      : "bg-card hover:border-blue-300"
                  )}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => toggleRepair(rt.id)}
                    className="shrink-0"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{rt.name}</p>
                    {rt.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">{rt.description}</p>
                    )}
                    <div className="mt-1.5 flex items-center gap-2">
                      <Badge variant="secondary" className="gap-1 text-xs">
                        <Clock className="size-3" /> {rt.base_duration_minutes} min
                      </Badge>
                    </div>
                  </div>
                  <p className="text-base font-semibold">
                    {formatCurrency(price.price_cents, price.currency)}
                  </p>
                </label>
              );
            })}
          </div>
        )}

        {selectedRepairs.size > 0 && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3">
            <span className="text-sm text-muted-foreground">
              {selectedRepairs.size} repair{selectedRepairs.size > 1 ? "s" : ""} selected
            </span>
            <span className="font-semibold">{formatCurrency(totalCents, "EUR")}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button
            disabled={selectedRepairs.size === 0}
            onClick={() => setStep(2)}
          >
            Continue <ChevronRight className="ml-1.5 size-4" />
          </Button>
        </div>
      </div>
    );
  }

  // ─── Step 2: Service Method ───────────────────────────────────────────────

  if (step === 2) {
    const methods = [
      {
        value: "drop_off" as const,
        label: "Drop-off",
        description: "Bring your device to our shop in Soest",
        icon: <MapPin className="size-5" />,
      },
      {
        value: "pickup" as const,
        label: "Pickup",
        description: "We come to you within Soest area",
        icon: <Truck className="size-5" />,
      },
      {
        value: "courier" as const,
        label: "Courier",
        description: "Ship your device — we pay return shipping",
        icon: <Package className="size-5" />,
      },
    ];

    return (
      <div>
        <StepIndicator current={2} />
        <h2 className="mb-6 text-lg font-semibold">How would you like to hand in your device?</h2>
        <div className="space-y-3">
          {methods.map((m) => (
            <button
              key={m.value}
              onClick={() => setServiceMethod(m.value)}
              className={cn(
                "flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-all cursor-pointer",
                serviceMethod === m.value
                  ? "border-blue-600 bg-blue-50 dark:bg-blue-950/30"
                  : "bg-card hover:border-blue-300"
              )}
            >
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full",
                  serviceMethod === m.value
                    ? "bg-blue-600 text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {m.icon}
              </div>
              <div className="flex-1">
                <p className="font-medium">{m.label}</p>
                <p className="text-sm text-muted-foreground">{m.description}</p>
              </div>
              {serviceMethod === m.value && (
                <Check className="size-5 shrink-0 text-blue-600" />
              )}
            </button>
          ))}
        </div>

        <div className="mt-6 flex justify-between">
          <Button variant="outline" onClick={() => setStep(1)}>
            <ChevronLeft className="mr-1.5 size-4" /> Back
          </Button>
          <Button onClick={() => setStep(3)}>
            Continue <ChevronRight className="ml-1.5 size-4" />
          </Button>
        </div>
      </div>
    );
  }

  // ─── Step 3: Date (Optional) ──────────────────────────────────────────────

  if (step === 3) {
    const today = new Date().toISOString().split("T")[0];
    return (
      <div>
        <StepIndicator current={3} />
        <h2 className="mb-2 text-lg font-semibold">Preferred date</h2>
        <p className="mb-6 text-sm text-muted-foreground">
          Optional — we&apos;ll contact you to confirm availability.
        </p>

        <div className="rounded-xl border bg-card p-6">
          <label className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CalendarDays className="size-4 text-primary" />
              Preferred drop-off / pickup date
            </div>
            <input
              type="date"
              min={today}
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Most repairs are completed same day. We&apos;re open Mon–Sat 9:00–18:00.
        </p>

        <div className="mt-6 flex justify-between">
          <Button variant="outline" onClick={() => setStep(2)}>
            <ChevronLeft className="mr-1.5 size-4" /> Back
          </Button>
          <Button onClick={() => setStep(4)}>
            Continue <ChevronRight className="ml-1.5 size-4" />
          </Button>
        </div>
      </div>
    );
  }

  // ─── Step 4: Contact Details ──────────────────────────────────────────────

  if (step === 4) {
    return (
      <div>
        <StepIndicator current={4} />
        <h2 className="mb-6 text-lg font-semibold">Your contact details</h2>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(() => setStep(5))}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="customer_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Jan de Vries" autoComplete="name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone *</FormLabel>
                    <FormControl>
                      <Input placeholder="+31 6 12345678" autoComplete="tel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email (for confirmation)</FormLabel>
                  <FormControl>
                    <Input placeholder="jan@example.com" autoComplete="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional notes</FormLabel>
                  <FormControl>
                    <textarea
                      rows={3}
                      placeholder="Describe any issues, damage, or specific requests..."
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-between pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(3)}>
                <ChevronLeft className="mr-1.5 size-4" /> Back
              </Button>
              <Button type="submit">
                Review Booking <ChevronRight className="ml-1.5 size-4" />
              </Button>
            </div>
          </form>
        </Form>
      </div>
    );
  }

  // ─── Step 5: Review & Confirm ─────────────────────────────────────────────

  const serviceLabels = { drop_off: "Drop-off", pickup: "Pickup", courier: "Courier" };

  return (
    <div>
      <StepIndicator current={5} />
      <h2 className="mb-6 text-lg font-semibold">Review your booking</h2>

      <div className="space-y-4">
        {/* Device */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Device</p>
                <p className="mt-1 font-semibold">
                  {selectedBrand?.name} {selectedModel?.name}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                Change
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Repairs */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Repairs</p>
              <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                Change
              </Button>
            </div>
            <div className="space-y-2">
              {selectedPrices.map((p) => {
                const rt = repairTypes.find((r) => r.id === p.repair_type_id);
                return (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <span>{rt?.name}</span>
                    <span className="font-medium">{formatCurrency(p.price_cents, p.currency)}</span>
                  </div>
                );
              })}
              <Separator className="my-2" />
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Total</span>
                <span className="text-base">{formatCurrency(totalCents, "EUR")}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Service + Date */}
        <Card>
          <CardContent className="p-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Service</p>
              <p className="mt-1 font-medium">{serviceLabels[serviceMethod]}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Date</p>
              <p className="mt-1 font-medium">{scheduledDate || "Flexible"}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="col-span-2 h-auto py-0 justify-start -ml-2 text-muted-foreground"
              onClick={() => setStep(2)}
            >
              Change
            </Button>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Contact</p>
              <Button variant="ghost" size="sm" onClick={() => setStep(4)}>
                Change
              </Button>
            </div>
            <p className="font-medium">{form.getValues("customer_name")}</p>
            <p className="text-sm text-muted-foreground">{form.getValues("phone")}</p>
            {form.getValues("email") && (
              <p className="text-sm text-muted-foreground">{form.getValues("email")}</p>
            )}
          </CardContent>
        </Card>

        {/* Warranty note */}
        <div className="flex items-start gap-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-4 text-sm text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <p>All repairs come with a <strong>90-day warranty</strong>. Payment on collection.</p>
        </div>

        {/* Terms */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem className="flex items-start gap-3 rounded-xl border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value === true}
                      onCheckedChange={(v) => field.onChange(v === true ? true : undefined)}
                      className="mt-0.5"
                    />
                  </FormControl>
                  <div>
                    <FormLabel className="font-normal">
                      I agree to the{" "}
                      <a href="/about" className="underline underline-offset-2">
                        terms and conditions
                      </a>{" "}
                      and confirm the details above are correct.
                    </FormLabel>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            <div className="mt-6 flex justify-between">
              <Button type="button" variant="outline" onClick={() => setStep(4)}>
                <ChevronLeft className="mr-1.5 size-4" /> Back
              </Button>
              <Button type="submit" size="lg" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                Confirm Booking
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
