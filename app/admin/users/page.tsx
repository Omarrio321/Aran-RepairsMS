import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { CreateUserForm } from "./create-user-form";

export const metadata: Metadata = { title: "Users — Aran Repairs Admin" };

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  staff: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  read_only: "bg-muted text-muted-foreground",
};

export default async function UsersPage() {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profiles } = await (supabase as any)
    .from("profiles")
    .select("id, full_name, role, active, phone, last_login_at, created_at")
    .order("created_at");

  type Profile = {
    id: string;
    full_name: string;
    role: string;
    active: boolean;
    phone: string | null;
    last_login_at: string | null;
    created_at: string;
  };

  const list = (profiles ?? []) as Profile[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Staff Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage who has access to the admin portal.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* User list */}
        <div className="lg:col-span-2">
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Role</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Last Login</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      No users yet
                    </td>
                  </tr>
                )}
                {list.map((p) => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium">{p.full_name}</p>
                      {p.phone && <p className="text-xs text-muted-foreground">{p.phone}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          ROLE_COLORS[p.role] ?? "bg-muted text-muted-foreground"
                        }`}
                      >
                        {p.role.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={p.active ? "default" : "secondary"}>
                        {p.active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {p.last_login_at ? formatDateTime(p.last_login_at) : "Never"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create user form */}
        <div>
          <Card>
            <CardContent className="p-5">
              <h2 className="mb-4 font-semibold">Invite Staff Member</h2>
              <CreateUserForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
