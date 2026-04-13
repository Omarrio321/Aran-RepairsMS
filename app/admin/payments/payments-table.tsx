"use client";

import { useState, useMemo, useTransition } from "react";
import { toast } from "sonner";
import { Check, CreditCard, Banknote, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { createManualPayment } from "@/app/_actions/payments";

type Payment = {
  id: string;
  reference_id: string;
  type: string;
  customer_name: string;
  amount_cents: number;
  currency: string;
  status: string;
  provider: string;
  notes: string | null;
  created_at: string;
};

type PendingBooking = {
  id: string;
  reference: string;
  customer_name: string;
  total_cents: number;
  currency: string;
  payment_status: string;
};

interface PaymentsTableProps {
  payments: Payment[];
  pendingBookings: PendingBooking[];
}

const STATUS_COLORS: Record<string, string> = {
  success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  refunded: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  stripe: <CreditCard className="size-3" />,
  cash: <Banknote className="size-3" />,
  card_terminal: <CreditCard className="size-3" />,
};

export function PaymentsTable({ payments, pendingBookings }: PaymentsTableProps) {
  const [search, setSearch] = useState("");
  const [markPaidBooking, setMarkPaidBooking] = useState<PendingBooking | null>(null);
  const [provider, setProvider] = useState<"cash" | "card_terminal">("cash");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    if (!search) return payments;
    const q = search.toLowerCase();
    return payments.filter(
      (p) =>
        p.customer_name.toLowerCase().includes(q) ||
        p.reference_id.toLowerCase().includes(q)
    );
  }, [payments, search]);

  const totalRevenue = payments
    .filter((p) => p.status === "success")
    .reduce((sum, p) => sum + p.amount_cents, 0);

  function handleMarkPaid() {
    if (!markPaidBooking) return;
    startTransition(async () => {
      const result = await createManualPayment({
        booking_id: markPaidBooking.id,
        reference: markPaidBooking.reference,
        customer_name: markPaidBooking.customer_name,
        amount_cents: markPaidBooking.total_cents,
        currency: markPaidBooking.currency,
        provider,
      });

      if (result.error) {
        toast.error("Failed to record payment");
        return;
      }

      toast.success("Payment recorded");
      setMarkPaidBooking(null);
    });
  }

  return (
    <div className="space-y-6">
      {/* KPI */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Revenue</p>
          <p className="mt-1 text-xl font-bold">{formatCurrency(totalRevenue, "EUR")}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Transactions</p>
          <p className="mt-1 text-xl font-bold">{payments.filter((p) => p.status === "success").length}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Pending Payments</p>
          <p className="mt-1 text-xl font-bold">{pendingBookings.length}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs text-muted-foreground">Refunded</p>
          <p className="mt-1 text-xl font-bold">{payments.filter((p) => p.status === "refunded").length}</p>
        </div>
      </div>

      {/* Pending bookings — mark as paid */}
      {pendingBookings.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold">Pending Payments</h2>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reference</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Customer</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Amount</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {pendingBookings.map((b) => (
                  <tr key={b.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-medium">{b.reference}</td>
                    <td className="px-4 py-3">{b.customer_name}</td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(b.total_cents, b.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs"
                        onClick={() => setMarkPaidBooking(b)}
                      >
                        <Check className="mr-1.5 size-3" /> Mark Paid
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transaction ledger */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">All Transactions</h2>
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Customer</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Amount</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Provider</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    No transactions yet
                  </td>
                </tr>
              )}
              {filtered.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDateTime(p.created_at)}
                  </td>
                  <td className="px-4 py-3 font-medium">{p.customer_name}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-xs capitalize">{p.type}</Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {formatCurrency(p.amount_cents, p.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground capitalize">
                      {PROVIDER_ICONS[p.provider]}
                      {p.provider.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                        STATUS_COLORS[p.status] ?? "bg-muted text-muted-foreground"
                      )}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mark Paid Dialog */}
      <Dialog open={!!markPaidBooking} onOpenChange={(o) => !o && setMarkPaidBooking(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Manual Payment</DialogTitle>
          </DialogHeader>
          {markPaidBooking && (
            <div className="space-y-4 py-2">
              <div className="rounded-lg bg-muted/40 p-4 text-sm">
                <p className="font-medium">{markPaidBooking.customer_name}</p>
                <p className="text-muted-foreground">{markPaidBooking.reference}</p>
                <p className="mt-2 text-lg font-bold">
                  {formatCurrency(markPaidBooking.total_cents, markPaidBooking.currency)}
                </p>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Payment Method</label>
                <Select value={provider} onValueChange={(v) => setProvider(v as "cash" | "card_terminal")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card_terminal">Card Terminal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setMarkPaidBooking(null)}>
              Cancel
            </Button>
            <Button onClick={handleMarkPaid} disabled={isPending}>
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Confirm Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
