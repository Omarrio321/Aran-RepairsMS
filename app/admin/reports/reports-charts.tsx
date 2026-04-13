"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { TrendingUp, Calendar, Wrench, Smartphone } from "lucide-react";

type Booking = {
  id: string;
  total_cents: number;
  status: string;
  created_at: string;
};

type RevenuePayment = {
  amount_cents: number;
  currency: string;
  created_at: string;
  status: string;
};

type ModelEntry = {
  brand_name_snapshot: string;
  model_name_snapshot: string;
};

type RepairEntry = {
  repair_name_snapshot: string;
};

interface ReportsChartsProps {
  bookings: Booking[];
  revenuePayments: RevenuePayment[];
  topModels: ModelEntry[];
  repairVolume: RepairEntry[];
}

const CHART_COLORS = [
  "#2563EB",
  "#0891B2",
  "#059669",
  "#D97706",
  "#DC2626",
  "#7C3AED",
  "#DB2777",
  "#65A30D",
];

const STATUS_PALETTE: Record<string, string> = {
  pending: "#F59E0B",
  paid: "#2563EB",
  in_progress: "#0891B2",
  completed: "#059669",
  picked_up: "#10B981",
  cancelled: "#EF4444",
};

function formatDateShort(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("nl-NL", { month: "short", day: "numeric" });
}

export function ReportsCharts({ bookings, revenuePayments, topModels, repairVolume }: ReportsChartsProps) {
  // ─── KPIs ─────────────────────────────────────────────────────────────────

  const totalRevenue = revenuePayments.reduce((sum, p) => sum + p.amount_cents, 0);
  const totalBookings = bookings.length;
  const completedBookings = bookings.filter((b) =>
    ["completed", "picked_up"].includes(b.status)
  ).length;
  const cancellations = bookings.filter((b) => b.status === "cancelled").length;

  // ─── Revenue over time (group by day) ────────────────────────────────────

  const revenueByDay = useMemo(() => {
    const map = new Map<string, number>();
    revenuePayments.forEach((p) => {
      const day = p.created_at.split("T")[0];
      map.set(day, (map.get(day) ?? 0) + p.amount_cents);
    });
    return Array.from(map.entries())
      .map(([date, amount_cents]) => ({
        date: formatDateShort(date),
        revenue: amount_cents / 100,
      }))
      .slice(-30);
  }, [revenuePayments]);

  // ─── Bookings by status ───────────────────────────────────────────────────

  const bookingsByStatus = useMemo(() => {
    const map = new Map<string, number>();
    bookings.forEach((b) => {
      map.set(b.status, (map.get(b.status) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([status, count]) => ({
      status: status.replace("_", " "),
      count,
      fill: STATUS_PALETTE[status] ?? "#94A3B8",
    }));
  }, [bookings]);

  // ─── Top 5 repair types ───────────────────────────────────────────────────

  const topRepairTypes = useMemo(() => {
    const map = new Map<string, number>();
    repairVolume.forEach((r) => {
      map.set(r.repair_name_snapshot, (map.get(r.repair_name_snapshot) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count], i) => ({
        name: name.length > 20 ? `${name.slice(0, 20)}…` : name,
        count,
        fill: CHART_COLORS[i],
      }));
  }, [repairVolume]);

  // ─── Top 10 models ────────────────────────────────────────────────────────

  const topModelsList = useMemo(() => {
    const map = new Map<string, number>();
    topModels.forEach((m) => {
      const key = `${m.brand_name_snapshot} ${m.model_name_snapshot}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([model, count]) => ({ model, count }));
  }, [topModels]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <TrendingUp className="size-4" />
              <span className="text-xs">Revenue (90d)</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{formatCurrency(totalRevenue, "EUR")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="size-4" />
              <span className="text-xs">Total Bookings</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{totalBookings}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Wrench className="size-4" />
              <span className="text-xs">Completed</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{completedBookings}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Smartphone className="size-4" />
              <span className="text-xs">Cancellations</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{cancellations}</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue line chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          {revenueByDay.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
              No revenue data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={revenueByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickFormatter={(v) => `€${v}`}
                />
                <Tooltip formatter={(v) => [`€${Number(v).toFixed(2)}`, "Revenue"]} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563EB"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bookings by status bar chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bookings by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {bookingsByStatus.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
                No booking data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={bookingsByStatus} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis
                    dataKey="status"
                    type="category"
                    width={80}
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {bookingsByStatus.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Top repair types pie chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Repair Types</CardTitle>
          </CardHeader>
          <CardContent>
            {topRepairTypes.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
                No repair data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={topRepairTypes}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) =>
                      `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
                    }
                    labelLine={false}
                  >
                    {topRepairTypes.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [v, "Repairs"]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top models table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Models Repaired</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {topModelsList.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No data yet</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-5 py-3 text-left font-medium text-muted-foreground">Model</th>
                  <th className="px-5 py-3 text-right font-medium text-muted-foreground">Repairs</th>
                  <th className="px-5 py-3 w-40" />
                </tr>
              </thead>
              <tbody>
                {topModelsList.map((m, i) => {
                  const maxCount = topModelsList[0]?.count ?? 1;
                  const pct = Math.round((m.count / maxCount) * 100);
                  return (
                    <tr key={i} className="border-b last:border-0">
                      <td className="px-5 py-3 font-medium">{m.model}</td>
                      <td className="px-5 py-3 text-right tabular-nums">{m.count}</td>
                      <td className="px-5 py-3">
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
