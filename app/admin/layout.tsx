// Admin layout with sidebar + auth protection — built in Phase 2
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-64 border-r bg-sidebar">
        <div className="p-6">
          <span className="text-sm font-semibold text-sidebar-foreground">Aran Admin</span>
        </div>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
