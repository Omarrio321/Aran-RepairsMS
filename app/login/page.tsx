import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./login-form";
import { Wrench } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage() {
  // If already logged in, redirect to admin
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo mark */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary">
            <Wrench className="size-6 text-primary-foreground" />
          </div>
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Aran Repairs</h1>
            <p className="text-sm text-muted-foreground">Sign in to the admin portal</p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-xl border bg-card p-8 shadow-sm">
          <LoginForm />
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Access restricted to authorised staff only.
        </p>
      </div>
    </div>
  );
}
