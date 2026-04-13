// Stripe webhook handler — built in Phase 6
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  // TODO: Phase 6 — verify Stripe signature and handle events
  return NextResponse.json({ received: true });
}
