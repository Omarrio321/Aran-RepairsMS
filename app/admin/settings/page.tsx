import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MapPin, Phone, Clock, Mail, Globe, CreditCard } from "lucide-react";

export const metadata: Metadata = { title: "Settings — Aran Repairs Admin" };

const SHOP_CONFIG = {
  name: "Aran Smartphone Repairs",
  address: "Hoofdstraat 18, 3762 XD Soest",
  phone: "+31 6 12 34 56 78",
  email: "info@aranrepairs.nl",
  website: "https://aranrepairs.nl",
  hours: [
    { day: "Monday – Friday", times: "09:00 – 18:00" },
    { day: "Saturday", times: "10:00 – 16:00" },
    { day: "Sunday", times: "Closed" },
  ],
};

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Shop information and configuration.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Shop Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Shop Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { icon: <Globe className="size-4" />, label: "Business Name", value: SHOP_CONFIG.name },
              { icon: <MapPin className="size-4" />, label: "Address", value: SHOP_CONFIG.address },
              { icon: <Phone className="size-4" />, label: "Phone", value: SHOP_CONFIG.phone },
              { icon: <Mail className="size-4" />, label: "Email", value: SHOP_CONFIG.email },
              { icon: <Globe className="size-4" />, label: "Website", value: SHOP_CONFIG.website },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  {icon}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-sm font-medium">{value}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Opening Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Opening Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {SHOP_CONFIG.hours.map(({ day, times }) => (
                <div key={day} className="flex items-center gap-3">
                  <Clock className="size-4 shrink-0 text-muted-foreground" />
                  <div className="flex flex-1 items-center justify-between">
                    <span className="text-sm">{day}</span>
                    <span
                      className={`text-sm font-medium ${
                        times === "Closed" ? "text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      {times}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Environment Variables */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Service Integration Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  name: "Supabase",
                  configured: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
                  icon: <Globe className="size-4" />,
                },
                {
                  name: "Stripe",
                  configured: !!process.env.STRIPE_SECRET_KEY,
                  icon: <CreditCard className="size-4" />,
                },
                {
                  name: "Resend",
                  configured: !!process.env.RESEND_API_KEY,
                  icon: <Mail className="size-4" />,
                },
                {
                  name: "App URL",
                  configured: !!process.env.NEXT_PUBLIC_APP_URL,
                  icon: <Globe className="size-4" />,
                },
              ].map(({ name, configured, icon }) => (
                <div
                  key={name}
                  className={`flex items-center gap-3 rounded-lg border p-3 ${
                    configured
                      ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
                      : "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
                  }`}
                >
                  <span className={configured ? "text-emerald-600" : "text-amber-600"}>
                    {icon}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{name}</p>
                    <p
                      className={`text-xs ${
                        configured ? "text-emerald-600" : "text-amber-600"
                      }`}
                    >
                      {configured ? "Configured" : "Not set"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 p-4 text-sm text-amber-800 dark:text-amber-300">
        <strong>Note:</strong> Shop information is currently hardcoded. To update it, edit{" "}
        <code className="font-mono text-xs">app/admin/settings/page.tsx</code> or add a settings
        table to the database.
      </div>
    </div>
  );
}
