import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import {
  CalendarPlus,
  UserPlus,
  PackagePlus,
  TrendingUp,
  Calendar,
  Users,
  Wrench,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard — Aran Repairs Admin" };

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  paid: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  picked_up: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  processing: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  shipped: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  in_progress: "In Progress",
  completed: "Completed",
  picked_up: "Picked Up",
  cancelled: "Cancelled",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
};

export default async function AdminDashboardPage() {
  const supabase = await createClient(true);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());

  const [
    { data: recentBookings },
    { data: recentOrders },
    { data: monthRevenue },
    { data: weekBookings },
    { data: pendingBookings },
    { data: totalCustomers },
  ] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("bookings")
      .select("id, reference, customer_name, brand_name_snapshot, model_name_snapshot, total_cents, currency, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("orders")
      .select("id, order_number, customer_name, total_cents, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("payments")
      .select("amount_cents")
      .eq("status", "success")
      .gte("created_at", startOfMonth),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("bookings")
      .select("id", { count: "exact" })
      .gte("created_at", startOfWeek.toISOString()),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("bookings")
      .select("id", { count: "exact" })
      .eq("payment_status", "pending")
      .neq("status", "cancelled"),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from("customers")
      .select("id", { count: "exact" }),
  ]);

  const monthRevenueTotal = ((monthRevenue ?? []) as Array<{ amount_cents: number }>).reduce(
    (sum, p) => sum + p.amount_cents,
    0
  );

  type Booking = {
    id: string;
    reference: string;
    customer_name: string;
    brand_name_snapshot: string;
    model_name_snapshot: string;
    total_cents: number;
    currency: string;
    status: string;
    created_at: string;
  };

  type Order = {
    id: string;
    order_number: string;
    customer_name: string;
    total_cents: number;
    status: string;
    created_at: string;
  };

  const kpis = [
    {
      label: "Revenue This Month",
      value: formatCurrency(monthRevenueTotal, "EUR"),
      icon: <TrendingUp className="size-5" />,
      color: "text-emerald-600",
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
    },
    {
      label: "Bookings This Week",
      value: weekBookings?.length?.toString() ?? "0",
      icon: <Calendar className="size-5" />,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      label: "Pending Payments",
      value: pendingBookings?.length?.toString() ?? "0",
      icon: <Wrench className="size-5" />,
      color: "text-amber-600",
      bg: "bg-amber-50 dark:bg-amber-950/30",
    },
    {
      label: "Total Customers",
      value: totalCustomers?.length?.toString() ?? "0",
      icon: <Users className="size-5" />,
      color: "text-primary",
      bg: "bg-primary/5",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back. Here&apos;s what&apos;s happening today.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-5">
              <div className={cn("mb-3 flex size-10 items-center justify-center rounded-lg", kpi.bg, kpi.color)}>
                {kpi.icon}
              </div>
              <p className="text-2xl font-bold">{kpi.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{kpi.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { href: "/admin/bookings/new", icon: <CalendarPlus className="size-4" />, label: "New Booking" },
          { href: "/admin/customers/new", icon: <UserPlus className="size-4" />, label: "New Customer" },
          { href: "/admin/products/new", icon: <PackagePlus className="size-4" />, label: "Add Product" },
        ].map((action) => (
          <Link key={action.href} href={action.href}>
            <Button variant="outline" className="w-full gap-2">
              {action.icon}
              {action.label}
            </Button>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Bookings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Bookings</CardTitle>
            <Link href="/admin/bookings" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
              View all <ChevronRight className="size-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {(recentBookings ?? []).length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-muted-foreground">No bookings yet</p>
            ) : (
              <div className="divide-y">
                {(recentBookings as Booking[]).map((b) => (
                  <Link
                    key={b.id}
                    href={`/admin/bookings/${b.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-muted/30 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium">{b.customer_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {b.brand_name_snapshot} {b.model_name_snapshot}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <p className="text-sm font-semibold">{formatCurrency(b.total_cents, b.currency)}</p>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                          STATUS_COLORS[b.status] ?? "bg-muted text-muted-foreground"
                        )}
                      >
                        {STATUS_LABELS[b.status] ?? b.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <Link href="/admin/orders" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
              View all <ChevronRight className="size-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {(recentOrders ?? []).length === 0 ? (
              <p className="px-5 py-6 text-center text-sm text-muted-foreground">No orders yet</p>
            ) : (
              <div className="divide-y">
                {(recentOrders as Order[]).map((o) => (
                  <Link
                    key={o.id}
                    href={`/admin/orders/${o.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-muted/30 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium">{o.customer_name}</p>
                      <p className="text-xs font-mono text-muted-foreground">{o.order_number}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <p className="text-sm font-semibold">{formatCurrency(o.total_cents, "EUR")}</p>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                          STATUS_COLORS[o.status] ?? "bg-muted text-muted-foreground"
                        )}
                      >
                        {STATUS_LABELS[o.status] ?? o.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
