import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Customer Devices — Aran Repairs Admin" };

export default async function DevicesPage() {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: devices } = await (supabase as any)
    .from("customer_devices")
    .select(
      "id, serial_number, color, nickname, created_at, brands(name), models(name), customers(id, full_name, phone)"
    )
    .order("created_at", { ascending: false })
    .limit(200);

  type DeviceRow = {
    id: string;
    serial_number: string | null;
    color: string | null;
    nickname: string | null;
    created_at: string;
    brands?: { name: string } | null;
    models?: { name: string } | null;
    customers?: { id: string; full_name: string; phone: string } | null;
  };

  const list = (devices ?? []) as DeviceRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Customer Devices</h1>
        <p className="mt-1 text-sm text-muted-foreground">{list.length} device(s) on record</p>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Customer</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Device</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Color / S/N</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Added</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  No devices on record yet
                </td>
              </tr>
            )}
            {list.map((d) => (
              <tr key={d.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  {d.customers ? (
                    <Link
                      href={`/admin/customers/${d.customers.id}`}
                      className="font-medium hover:underline"
                    >
                      {d.customers.full_name}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                  {d.customers?.phone && (
                    <p className="text-xs text-muted-foreground">{d.customers.phone}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">
                    {d.brands?.name} {d.models?.name}
                  </p>
                  {d.nickname && (
                    <p className="text-xs text-muted-foreground">&quot;{d.nickname}&quot;</p>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs">
                  {[d.color, d.serial_number].filter(Boolean).join(" · ") || "—"}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {formatDateTime(d.created_at)}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/bookings/new`}>
                    <Button variant="ghost" size="sm" className="text-xs">Book Repair</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
