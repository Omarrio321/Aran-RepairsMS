import type { Metadata } from "next";
import { TrackForm } from "./track-form";

export const metadata: Metadata = {
  title: "Track Your Repair — Aran Repairs",
  description: "Look up the status of your repair booking using your reference number.",
};

export default function TrackPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Track Your Repair</h1>
        <p className="mt-2 text-muted-foreground">
          Enter your reference number and phone number to check your repair status.
        </p>
      </div>
      <TrackForm />
    </div>
  );
}
