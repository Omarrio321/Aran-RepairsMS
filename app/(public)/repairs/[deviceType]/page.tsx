import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ deviceType: string }>;
}): Promise<Metadata> {
  const { deviceType } = await params;
  return { title: `${deviceType.charAt(0).toUpperCase() + deviceType.slice(1)} Repairs` };
}

export default async function DeviceTypePage({
  params,
}: {
  params: Promise<{ deviceType: string }>;
}) {
  const { deviceType } = await params;
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: deviceTypeData } = await (supabase as any)
    .from("device_types")
    .select("id, name, slug")
    .eq("slug", deviceType)
    .single();

  if (!deviceTypeData) notFound();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: brands } = await (supabase as any)
    .from("brands")
    .select("id, name, slug, logo_url")
    .eq("device_type_id", deviceTypeData.id)
    .order("name");

  const brandList = (brands ?? []) as Array<{
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
  }>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/repairs" className="flex items-center gap-1 hover:text-foreground transition-colors">
          <ArrowLeft className="size-3.5" />
          All devices
        </Link>
        <span>/</span>
        <span className="font-medium text-foreground capitalize">{deviceType}</span>
      </nav>

      <div className="mb-12">
        <h1 className="text-3xl font-semibold tracking-tight capitalize">
          {deviceTypeData.name} Repairs
        </h1>
        <p className="mt-3 text-muted-foreground">
          Choose your brand to see models and repair prices.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {brandList.map((brand) => (
          <Link key={brand.id} href={`/repairs/${deviceType}/${brand.slug}`}>
            <Card className="group cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-sm font-bold">
                    {brand.name[0]}
                  </div>
                  <span className="font-medium">{brand.name}</span>
                </div>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
