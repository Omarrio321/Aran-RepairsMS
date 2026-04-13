// Login page — built in Phase 2
export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-sm space-y-6 rounded-lg border bg-card p-8 shadow-sm">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to access the admin portal
          </p>
        </div>
        <p className="text-center text-sm text-muted-foreground">Auth coming in Phase 2</p>
      </div>
    </div>
  );
}
