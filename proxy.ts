import { type NextRequest, NextResponse } from "next/server";

// Next.js 16 uses proxy.ts instead of middleware.ts.
// This will be replaced with Supabase SSR auth cookie refresh in Phase 2.
export async function proxy(request: NextRequest) {
  return NextResponse.next({
    request,
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
