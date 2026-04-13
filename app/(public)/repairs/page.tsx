import type { Metadata } from "next";
import Link from "next/link";
import {
  Smartphone,
  Tablet,
  Laptop,
  Watch,
  Gamepad2,
  ArrowRight,
  LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Repairs",
  description: "Browse repair prices by device type, brand, and model.",
};

// Map Supabase icon name to Lucide component
const iconMap: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  tablet: Tablet,
  laptop: Laptop,
  watch: Watch,
  "gamepad-2": Gamepad2,
};

export default async function RepairsPage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: deviceTypes } = await (supabase as any)
    .from("device_types")
    .select("*")
    .order("sort_order");

  const types = (deviceTypes ?? []) as Array<{
    id: string;
    name: string;
    slug: string;
    icon: string;
  }>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">What device needs repairing?</h1>
        <p className="mt-3 text-muted-foreground">
          Select your device type to browse brands and repair prices.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {types.map((type) => {
          const Icon = iconMap[type.icon] ?? Smartphone;
          return (
            <Link key={type.id} href={`/repairs/${type.slug}`}>
              <Card className="group cursor-pointer transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col items-center gap-4 p-8">
                  <div className="flex size-14 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                    <Icon className="size-7 text-primary" />
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium">
                    {type.name}
                    <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
