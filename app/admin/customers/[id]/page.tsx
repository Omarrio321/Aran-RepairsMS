import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone, Mail, MapPin, Pencil, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { AddDeviceSheet } from "./add-device-sheet";

export const metadata: Metadata = { title: "Customer — Aran Repairs Admin" };

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  in_progress: "In Progress",
  completed: "Completed",
  picked_up: "Picked Up",
  cancelled: "Cancelled",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  paid: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  picked_up: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient(true);

  const [
    { data: customer },
    { data: devices },
    { data: bookings },
    { data: brands },
    { data: models },
  ] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("customers")
      .select("*")
      .eq("id", id)
      .single(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("customer_devices")
      .select("id, brand_id, model_id, serial_number, color, condition_notes, nickname, created_at, brands(name), models(name)")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("bookings")
      .select("id, reference, brand_name_snapshot, model_name_snapshot, total_cents, currency, status, created_at")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("brands").select("id, name").order("name"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).from("models").select("id, name, brand_id").eq("active", true).order("name"),
  ]);

  if (!customer) notFound();

  type Device = {
    id: string;
    brand_id: string;
    model_id: string;
    serial_number: string | null;
    color: string | null;
    condition_notes: string | null;
    nickname: string | null;
    created_at: string;
    brands?: { name: string } | null;
    models?: { name: string } | null;
  };

  type Booking = {
    id: string;
    reference: string;
    brand_name_snapshot: string;
    model_name_snapshot: string;
    total_cents: number;
    currency: string;
    status: string;
    created_at: string;
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Customers
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="font-semibold">{customer.full_name}</span>
        </div>
        <Link href={`/admin/customers/${id}/edit`}>
          <Button variant="outline" size="sm">
            <Pencil className="mr-1.5 size-3.5" /> Edit
          </Button>
        </Link>
      </div>

      {/* Customer info card */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Phone className="size-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <a href={`tel:${customer.phone}`} className="font-medium hover:underline">
                  {customer.phone}
                </a>
              </div>
            </div>
            {customer.email && (
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Mail className="size-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <a href={`mailto:${customer.email}`} className="font-medium hover:underline text-sm">
                    {customer.email}
                  </a>
                </div>
              </div>
            )}
            {(customer.city || customer.address_line) && (
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <MapPin className="size-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="font-medium text-sm">
                    {customer.address_line ? `${customer.address_line}, ` : ""}
                    {customer.city ?? ""}
                    {customer.postal_code ? ` ${customer.postal_code}` : ""}
                  </p>
                </div>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground">Customer since</p>
              <p className="mt-1 font-medium text-sm">{formatDateTime(customer.created_at)}</p>
            </div>
          </div>
          {customer.notes && (
            <div className="mt-4 rounded-lg bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
              {customer.notes}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="devices">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="devices">
              Devices
              {devices?.length ? (
                <Badge variant="secondary" className="ml-1.5 text-xs">{devices.length}</Badge>
              ) : null}
            </TabsTrigger>
            <TabsTrigger value="bookings">
              Bookings
              {bookings?.length ? (
                <Badge variant="secondary" className="ml-1.5 text-xs">{bookings.length}</Badge>
              ) : null}
            </TabsTrigger>
          </TabsList>
          <AddDeviceSheet
            customerId={id}
            brands={brands ?? []}
            models={models ?? []}
            trigger={
              <Button size="sm">
                <Plus className="mr-1.5 size-4" /> Add Device
              </Button>
            }
          />
        </div>

        <TabsContent value="devices" className="mt-4">
          {(devices ?? []).length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
              No devices added yet. Click &quot;Add Device&quot; to link a device.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(devices as Device[]).map((device) => (
                <Card key={device.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">
                          {device.brands?.name} {device.models?.name}
                        </p>
                        {device.nickname && (
                          <p className="text-xs text-muted-foreground">&quot;{device.nickname}&quot;</p>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                      {device.color && (
                        <p>Color: <span className="text-foreground">{device.color}</span></p>
                      )}
                      {device.serial_number && (
                        <p>S/N: <span className="font-mono text-foreground">{device.serial_number}</span></p>
                      )}
                      {device.condition_notes && (
                        <p className="line-clamp-2">{device.condition_notes}</p>
                      )}
                    </div>
                    <div className="mt-3">
                      <Link href={`/admin/bookings/new`}>
                        <Button variant="outline" size="sm" className="w-full text-xs">
                          Book Repair
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="bookings" className="mt-4">
          {(bookings ?? []).length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
              No bookings yet for this customer.
            </div>
          ) : (
            <div className="rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reference</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Device</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Total</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {(bookings as Booking[]).map((b) => (
                    <tr key={b.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-medium">{b.reference}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {b.brand_name_snapshot} {b.model_name_snapshot}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {formatCurrency(b.total_cents, b.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            STATUS_COLORS[b.status] ?? "bg-muted text-muted-foreground"
                          }`}
                        >
                          {STATUS_LABELS[b.status] ?? b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDateTime(b.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/bookings/${b.id}`}>
                          <Button variant="ghost" size="sm" className="text-xs">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
