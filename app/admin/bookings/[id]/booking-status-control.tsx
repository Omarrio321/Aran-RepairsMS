"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateBookingStatus, updateBookingNotes } from "@/app/_actions/bookings";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "picked_up", label: "Picked Up" },
  { value: "cancelled", label: "Cancelled" },
];

interface BookingStatusControlProps {
  bookingId: string;
  currentStatus: string;
  currentNotes: string;
}

export function BookingStatusControl({
  bookingId,
  currentStatus,
  currentNotes,
}: BookingStatusControlProps) {
  const [status, setStatus] = useState(currentStatus);
  const [notes, setNotes] = useState(currentNotes);
  const [isPending, startTransition] = useTransition();

  function handleStatusChange(newStatus: string) {
    if (newStatus === status) return;
    const prev = status;
    setStatus(newStatus);
    startTransition(async () => {
      const result = await updateBookingStatus(bookingId, newStatus, "Admin");
      if (result.error) {
        toast.error("Failed to update status");
        setStatus(prev);
      } else {
        toast.success("Status updated");
      }
    });
  }

  function handleSaveNotes() {
    startTransition(async () => {
      const result = await updateBookingNotes(bookingId, notes);
      if (result.error) toast.error("Failed to save notes");
      else toast.success("Notes saved");
    });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Status & Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Booking Status</label>
          <Select value={status} onValueChange={handleStatusChange} disabled={isPending}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Internal Notes</label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Add internal notes about this booking..."
            className="resize-none"
          />
          <div className="mt-2 flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={handleSaveNotes}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <Save className="mr-1.5 size-3.5" />
              )}
              Save Notes
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
