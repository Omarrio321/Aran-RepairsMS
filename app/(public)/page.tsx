import Link from "next/link";
import {
  Monitor,
  Battery,
  Zap,
  Camera,
  Droplets,
  ArrowRight,
  CheckCircle,
  Star,
  ShieldCheck,
  Clock,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const brands = [
  { name: "Apple", initial: "A", color: "bg-slate-900 text-white" },
  { name: "Samsung", initial: "S", color: "bg-blue-600 text-white" },
  { name: "Google", initial: "G", color: "bg-green-600 text-white" },
  { name: "Xiaomi", initial: "X", color: "bg-orange-500 text-white" },
  { name: "OnePlus", initial: "O", color: "bg-red-600 text-white" },
  { name: "Sony", initial: "S", color: "bg-slate-700 text-white" },
  { name: "Huawei", initial: "H", color: "bg-rose-600 text-white" },
  { name: "Other", initial: "?", color: "bg-muted text-muted-foreground" },
];

const services = [
  {
    icon: Monitor,
    title: "Screen Replacement",
    description: "Cracked or unresponsive display? We replace screens for all major models.",
    from: 149,
  },
  {
    icon: Battery,
    title: "Battery Replacement",
    description: "Restore your phone's battery life with a genuine-quality replacement.",
    from: 59,
  },
  {
    icon: Zap,
    title: "Charging Port",
    description: "Loose or broken USB-C / Lightning port? Fixed same day in most cases.",
    from: 49,
  },
  {
    icon: Camera,
    title: "Camera Repair",
    description: "Blurry photos or a broken camera module repaired by certified technicians.",
    from: 99,
  },
  {
    icon: Droplets,
    title: "Water Damage",
    description: "Dropped in water? Don't wait — bring it in and we'll assess and treat it.",
    from: 49,
  },
  {
    icon: Smartphone,
    title: "Other Repairs",
    description: "Speaker, back glass, software resets, data recovery, and much more.",
    from: 39,
  },
];

const whyUs = [
  { icon: ShieldCheck, title: "90-Day Warranty", desc: "Every repair comes with a 90-day parts and labour guarantee." },
  { icon: Clock, title: "Same-Day Service", desc: "Most repairs completed the same day, often within the hour." },
  { icon: Star, title: "Genuine Quality Parts", desc: "We use OEM-quality components for lasting, reliable repairs." },
  { icon: CheckCircle, title: "Free Diagnosis", desc: "Bring your device in — we diagnose the problem at no charge." },
];

const testimonials = [
  {
    name: "Lars V.",
    location: "Soest",
    rating: 5,
    text: "Screen replaced in under an hour. Works perfectly. Highly recommended!",
  },
  {
    name: "Emma de J.",
    location: "Amersfoort",
    rating: 5,
    text: "Thought my phone was dead after falling in water. They saved it the same day.",
  },
  {
    name: "Pieter B.",
    location: "Baarn",
    rating: 5,
    text: "Very professional service. Fair pricing and the repair was perfect first time.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* ─── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b bg-background">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:64px_64px] opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-6 gap-1.5">
              <span className="size-1.5 rounded-full bg-green-500" />
              Open today · Soest, Netherlands
            </Badge>

            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Your phone,{" "}
              <span className="text-primary">repaired right.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg text-muted-foreground leading-relaxed">
              Expert smartphone repairs for Apple, Samsung, Google, and more.
              Same-day service, 90-day warranty, honest pricing — no hidden fees.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/booking/new">
                  Book a Repair
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/repairs">See Prices</Link>
              </Button>
            </div>

            {/* Trust signals */}
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
              {[
                "Free diagnosis",
                "90-day warranty",
                "Same-day repairs",
                "5★ rated",
              ].map((signal) => (
                <div key={signal} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="size-4 text-green-500 shrink-0" />
                  {signal}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── BRANDS ───────────────────────────────────────────── */}
      <section className="border-b py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-8 text-center text-sm font-medium uppercase tracking-wider text-muted-foreground">
            We repair all major brands
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {brands.map((brand) => (
              <Link
                key={brand.name}
                href={`/repairs/smartphone/${brand.name.toLowerCase()}`}
                className="group flex items-center gap-3 rounded-lg border bg-card px-4 py-3 shadow-sm transition-shadow hover:shadow-md cursor-pointer"
              >
                <div
                  className={`flex size-8 items-center justify-center rounded-md text-xs font-bold ${brand.color}`}
                >
                  {brand.initial}
                </div>
                <span className="text-sm font-medium text-card-foreground group-hover:text-primary transition-colors">
                  {brand.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SERVICES ─────────────────────────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Common repairs</h2>
            <p className="mt-3 text-muted-foreground">
              Fast, professional fixes for the issues that matter most.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Card
                key={service.title}
                className="group cursor-pointer transition-shadow hover:shadow-md"
              >
                <CardContent className="p-6">
                  <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10">
                    <service.icon className="size-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-card-foreground">{service.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {service.description}
                  </p>
                  <p className="mt-4 text-sm font-medium text-primary">
                    From €{(service.from / 100 * 10).toFixed(2).replace(".", ",")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button variant="outline" asChild>
              <Link href="/repairs">
                View all repair prices
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ─── WHY US ───────────────────────────────────────────── */}
      <section className="border-y bg-muted/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Why choose Aran Repairs?</h2>
            <p className="mt-3 text-muted-foreground">
              We treat every device like it&apos;s our own.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {whyUs.map((item) => (
              <div key={item.title} className="text-center">
                <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/10">
                  <item.icon className="size-6 text-primary" />
                </div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─────────────────────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">What our customers say</h2>
            <div className="mt-3 flex items-center justify-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-2 text-sm text-muted-foreground">5.0 · 200+ reviews</span>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.name}>
                <CardContent className="p-6">
                  <div className="mb-3 flex gap-0.5">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ──────────────────────────────────────────────── */}
      <section className="border-t py-20">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight">
            Ready to fix your device?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Book online in under 2 minutes. We&apos;ll confirm your appointment by phone.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/booking/new">
                Book a Repair
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/track">Track My Repair</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
