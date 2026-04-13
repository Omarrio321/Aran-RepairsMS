import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/features/admin/admin-sidebar";
import { AdminTopbar } from "@/components/features/admin/admin-topbar";
import type { Database } from "@/lib/supabase/database.types";
import type { UserRole } from "@/types";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

// This layout protects every route under /admin.
// It checks auth server-side on every render — proxy.ts ensures the
// session cookie is refreshed before we get here.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  // 1. Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // 2. Fetch the staff profile (role + active flag)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rawProfile } = await (supabase as any)
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const profile = rawProfile as ProfileRow | null;

  // If profile not found or account is inactive, sign out and redirect
  if (!profile || !profile.active) {
    await supabase.auth.signOut();
    redirect("/login");
  }

  const role = profile.role as UserRole;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar — hidden on mobile, shown on lg+ */}
      <div className="hidden lg:flex lg:shrink-0">
        <AdminSidebar role={role} />
      </div>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminTopbar userName={profile.full_name} userRole={role} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
