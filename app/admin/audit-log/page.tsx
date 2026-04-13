import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Audit Log — Aran Repairs Admin" };

export default async function AuditLogPage() {
  const supabase = await createClient(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: logs } = await (supabase as any)
    .from("audit_logs")
    .select("id, actor_name, action, entity_type, entity_id, details, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  type Log = {
    id: string;
    actor_name: string;
    action: string;
    entity_type: string | null;
    entity_id: string | null;
    details: Record<string, unknown> | null;
    created_at: string;
  };

  const list = (logs ?? []) as Log[];

  function actionColor(action: string): string {
    if (action.includes("created") || action.includes("login")) {
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
    }
    if (action.includes("deleted") || action.includes("cancelled")) {
      return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
    }
    if (action.includes("updated") || action.includes("status")) {
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300";
    }
    return "bg-muted text-muted-foreground";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Audit Log</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          All significant actions taken by staff members.
        </p>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Time</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Actor</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Action</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Entity</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Details</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  No audit entries yet
                </td>
              </tr>
            )}
            {list.map((log) => (
              <tr key={log.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                  {formatDateTime(log.created_at)}
                </td>
                <td className="px-4 py-3 font-medium text-sm">{log.actor_name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${actionColor(log.action)}`}
                  >
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {log.entity_type && (
                    <span className="text-xs text-muted-foreground">
                      {log.entity_type}
                      {log.entity_id && (
                        <span className="ml-1 font-mono">{log.entity_id.slice(0, 8)}…</span>
                      )}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 max-w-xs">
                  {log.details && (
                    <p className="text-xs text-muted-foreground truncate">
                      {JSON.stringify(log.details)}
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
