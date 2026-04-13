"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  CheckCircle,
  Clock,
  Wrench,
  PackageCheck,
  XCircle,
  Loader2,
  Search,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const schema = z.object({
  reference: z.string().min(3, "Enter your booking reference (e.g. ARN-2024-0001)"),
  phone: z.string().min(7, "Enter the phone number used when booking"),
});

type FormValues = z.infer<typeof schema>;

type BookingResult = {
  reference: string;
  customer_name: string;
  brand_name_snapshot: string;
  model_name_snapshot: string;
  status: string;
  service_method: string;
  scheduled_at: string | null;
  total_cents: number;
  currency: string;
  created_at: string;
  booking_items: Array<{ repair_name_snapshot: string; price_cents: number }>;
};

const statusConfig: Record<
  string,
  { label: string; icon: React.ReactNode; color: string }
> = {
  pending: {
    label: "Pending Confirmation",
    icon: <Clock className="size-4" />,
    color: "text-amber-600 bg-amber-50 dark:bg-amber-950/30",
  },
  paid: {
    label: "Paid — Awaiting Service",
    icon: <CheckCircle className="size-4" />,
    color: "text-blue-600 bg-blue-50 dark:bg-blue-950/30",
  },
  in_progress: {
    label: "Repair In Progress",
    icon: <Wrench className="size-4" />,
    color: "text-blue-600 bg-blue-50 dark:bg-blue-950/30",
  },
  completed: {
    label: "Repair Completed",
    icon: <CheckCircle className="size-4" />,
    color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30",
  },
  picked_up: {
    label: "Picked Up",
    icon: <PackageCheck className="size-4" />,
    color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30",
  },
  cancelled: {
    label: "Cancelled",
    icon: <XCircle className="size-4" />,
    color: "text-destructive bg-destructive/10",
  },
};

export function TrackForm() {
  const [isPending, startTransition] = useTransition();
  const [booking, setBooking] = useState<BookingResult | null>(null);
  const [notFound, setNotFound] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reference: "", phone: "" },
  });

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      setBooking(null);
      setNotFound(false);

      const supabase = createClient();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any)
        .from("bookings")
        .select(
          "reference, customer_name, brand_name_snapshot, model_name_snapshot, status, service_method, scheduled_at, total_cents, currency, created_at, booking_items(repair_name_snapshot, price_cents)"
        )
        .eq("reference", values.reference.trim().toUpperCase())
        .eq("phone", values.phone.trim())
        .single();

      if (!data) {
        setNotFound(true);
        return;
      }

      setBooking(data as BookingResult);
    });
  }

  const statusInfo = booking ? statusConfig[booking.status] ?? statusConfig.pending : null;
  const serviceLabels: Record<string, string> = {
    drop_off: "Drop-off",
    pickup: "Pickup",
    courier: "Courier",
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Booking Reference</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="ARN-2024-0001"
                        className="font-mono uppercase"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      />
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
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+31 6 12345678" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Search className="mr-2 size-4" />
                )}
                Look Up Booking
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {notFound && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>
            No booking found with that reference and phone number. Please check your details.
          </AlertDescription>
        </Alert>
      )}

      {booking && statusInfo && (
        <Card>
          <CardContent className="p-0">
            {/* Status banner */}
            <div className={`flex items-center gap-3 rounded-t-lg px-5 py-4 ${statusInfo.color}`}>
              {statusInfo.icon}
              <div>
                <p className="text-xs font-medium uppercase tracking-wide opacity-70">Status</p>
                <p className="font-semibold">{statusInfo.label}</p>
              </div>
              <Badge variant="outline" className="ml-auto font-mono">
                {booking.reference}
              </Badge>
            </div>

            <div className="divide-y">
              <div className="px-5 py-4">
                <p className="text-xs text-muted-foreground">Device</p>
                <p className="mt-0.5 font-medium">
                  {booking.brand_name_snapshot} {booking.model_name_snapshot}
                </p>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs text-muted-foreground mb-2">Repairs</p>
                <div className="space-y-1">
                  {booking.booking_items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span>{item.repair_name_snapshot}</span>
                      <span className="font-medium">
                        {formatCurrency(item.price_cents, booking.currency)}
                      </span>
                    </div>
                  ))}
                </div>
                <Separator className="my-2" />
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Total</span>
                  <span>{formatCurrency(booking.total_cents, booking.currency)}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 px-5 py-4">
                <div>
                  <p className="text-xs text-muted-foreground">Service</p>
                  <p className="mt-0.5 text-sm font-medium">
                    {serviceLabels[booking.service_method] ?? booking.service_method}
                  </p>
                </div>
                {booking.scheduled_at && (
                  <div>
                    <p className="text-xs text-muted-foreground">Scheduled</p>
                    <p className="mt-0.5 text-sm font-medium">
                      {formatDateTime(booking.scheduled_at)}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground">Booked on</p>
                  <p className="mt-0.5 text-sm font-medium">{formatDateTime(booking.created_at)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
