import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ deviceType: string; brand: string; model: string }>;
}): Promise<Metadata> {
  const { model: modelId } = await params;
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from("models").select("name").eq("id", modelId).single();
  return { title: data ? `${data.name} Repairs` : "Repairs" };
}

export default async function ModelRepairsPage({
  params,
}: {
  params: Promise<{ deviceType: string; brand: string; model: string }>;
}) {
  const { deviceType, brand: brandSlug, model: modelId } = await params;
  const supabase = await createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: model } = await (supabase as any)
    .from("models")
    .select("id, name, brand_id, brands(name, slug)")
    .eq("id", modelId)
    .single();

  if (!model) notFound();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: prices } = await (supabase as any)
    .from("model_repair_prices")
    .select("id, price_cents, currency, repair_types(id, name, description, base_duration_minutes, icon)")
    .eq("model_id", modelId)
    .eq("active", true)
    .order("price_cents");

  const priceList = (prices ?? []) as Array<{
    id: string;
    price_cents: number;
    currency: string;
    repair_types: {
      id: string;
      name: string;
      description: string | null;
      base_duration_minutes: number;
      icon: string | null;
    };
  }>;

  const brandName = (model.brands as { name: string; slug: string })?.name ?? brandSlug;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href={`/repairs/${deviceType}/${brandSlug}`} className="flex items-center gap-1 hover:text-foreground transition-colors">
          <ArrowLeft className="size-3.5" />
          {brandName}
        </Link>
        <span>/</span>
        <span className="font-medium text-foreground">{model.name}</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          {brandName} {model.name} Repairs
        </h1>
        <p className="mt-3 text-muted-foreground">
          All repair prices are fixed — no hidden fees. Most repairs completed same day.
        </p>
      </div>

      {/* Price list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Available repairs</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {priceList.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-muted-foreground">
              No prices listed yet — contact us for a quote.
            </p>
          ) : (
            <div>
              {priceList.map((item, index) => (
                <div key={item.id}>
                  <div className="flex items-center justify-between gap-4 px-6 py-4">
                    <div className="flex-1">
                      <p className="font-medium">{item.repair_types.name}</p>
                      {item.repair_types.description && (
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {item.repair_types.description}
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center gap-3">
                        <Badge variant="secondary" className="gap-1 text-xs">
                          <Clock className="size-3" />
                          {item.repair_types.base_duration_minutes} min
                        </Badge>
                        <span className="flex items-center gap-1 text-xs text-green-600">
                          <CheckCircle className="size-3" />
                          90-day warranty
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-lg font-semibold">
                        {formatCurrency(item.price_cents, item.currency)}
                      </p>
                    </div>
                  </div>
                  {index < priceList.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* CTA */}
      <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border bg-muted/30 p-8 text-center">
        <h2 className="text-lg font-semibold">Ready to book?</h2>
        <p className="text-sm text-muted-foreground">
          Book online and we&apos;ll confirm your appointment. Drop-off, pickup, or courier available.
        </p>
        <Button asChild size="lg" className="mt-2">
          <Link href={`/booking/new?model=${modelId}`}>
            Book {model.name} Repair
          </Link>
        </Button>
      </div>
    </div>
  );
}
