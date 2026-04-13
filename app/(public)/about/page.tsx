import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock, Shield, Wrench, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us — Aran Repairs",
  description: "Learn about Aran Smartphone Repairs in Soest, Netherlands.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-16 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">About Aran Repairs</h1>
        <p className="mt-4 mx-auto max-w-2xl text-lg text-muted-foreground">
          Your trusted smartphone repair specialist in Soest, Netherlands. Fixed prices, no
          surprises, and a 90-day warranty on every repair.
        </p>
      </div>

      <div className="mb-16 grid gap-6 sm:grid-cols-3">
        {[
          {
            icon: <Shield className="size-6" />,
            title: "Honest Pricing",
            description: "We quote a fixed price before we start. What we say is what you pay — no hidden fees.",
          },
          {
            icon: <Wrench className="size-6" />,
            title: "Expert Repairs",
            description: "Certified technician with 6+ years of experience. Quality replacement parts only.",
          },
          {
            icon: <Star className="size-6" />,
            title: "90-Day Warranty",
            description: "Every repair comes with a 90-day warranty. If something goes wrong, we fix it for free.",
          },
        ].map(({ icon, title, description }) => (
          <Card key={title}>
            <CardContent className="p-6">
              <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                {icon}
              </div>
              <h2 className="mb-2 font-semibold">{title}</h2>
              <p className="text-sm text-muted-foreground">{description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mb-16 rounded-2xl bg-muted/40 p-8">
        <h2 className="mb-4 text-xl font-semibold">Our Story</h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            Aran Repairs was founded in Soest with a simple mission: make professional smartphone
            repair accessible to everyone. Too many people were throwing away phones that just
            needed a new screen, or paying inflated prices at chain shops.
          </p>
          <p>
            As a solo technician, I keep overheads low so I can offer fair prices without cutting
            corners on quality. Every repair is done by me personally — you always know who&apos;s
            working on your device.
          </p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="font-semibold">Contact</h2>
            {[
              { icon: <MapPin className="size-4" />, text: "Hoofdstraat 18, 3762 XD Soest" },
              { icon: <Phone className="size-4" />, text: "+31 6 12 34 56 78" },
              { icon: <Mail className="size-4" />, text: "info@aranrepairs.nl" },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm">
                <span className="text-muted-foreground">{icon}</span>
                <span>{text}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-6">
            <h2 className="flex items-center gap-2 font-semibold">
              <Clock className="size-4" /> Opening Hours
            </h2>
            {[
              { day: "Monday – Friday", hours: "09:00 – 18:00" },
              { day: "Saturday", hours: "10:00 – 16:00" },
              { day: "Sunday", hours: "Closed" },
            ].map(({ day, hours }) => (
              <div key={day} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{day}</span>
                <span className={hours === "Closed" ? "text-muted-foreground" : "font-medium"}>
                  {hours}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
