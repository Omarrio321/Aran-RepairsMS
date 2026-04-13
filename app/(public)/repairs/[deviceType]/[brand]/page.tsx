import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Smartphone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ deviceType: string; brand: string }>;
}): Promise<Metadata> {
  const { brand } = await params;
  return { title: `${brand.charAt(0).toUpperCase() + brand.slice(1)} Repairs` };
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ deviceType: string; brand: string }>;
}) {
  const { deviceType, brand: brandSlug } = await params;
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: brandData } = await (supabase as any)
    .from("brands")
    .select("id, name, slug")
    .eq("slug", brandSlug)
    .single();

  if (!brandData) notFound();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: models } = await (supabase as any)
    .from("models")
    .select("id, name, image_url, release_year")
    .eq("brand_id", brandData.id)
    .eq("active", true)
    .order("release_year", { ascending: false });

  const modelList = (models ?? []) as Array<{
    id: string;
    name: string;
    image_url: string | null;
    release_year: number | null;
  }>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/repairs" className="hover:text-foreground transition-colors">
          Repairs
        </Link>
        <span>/</span>
        <Link href={`/repairs/${deviceType}`} className="flex items-center gap-1 hover:text-foreground transition-colors">
          <ArrowLeft className="size-3.5" />
          <span className="capitalize">{deviceType}</span>
        </Link>
        <span>/</span>
        <span className="font-medium text-foreground">{brandData.name}</span>
      </nav>

      <div className="mb-12">
        <h1 className="text-3xl font-semibold tracking-tight">
          {brandData.name} Repairs
        </h1>
        <p className="mt-3 text-muted-foreground">
          Select your model to see available repairs and prices.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {modelList.map((model) => (
          <Link key={model.id} href={`/repairs/${deviceType}/${brandSlug}/${model.id}`}>
            <Card className="group cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <Smartphone className="size-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium leading-tight">{model.name}</p>
                    {model.release_year && (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        {model.release_year}
                      </Badge>
                    )}
                  </div>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
