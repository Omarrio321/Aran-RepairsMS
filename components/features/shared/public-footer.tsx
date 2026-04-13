import Link from "next/link";
import { MapPin, Phone, Clock, Wrench } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
                <Wrench className="size-4 text-primary-foreground" />
              </div>
              <span className="text-sm font-semibold">Aran Repairs</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Professional smartphone and device repairs in Soest, Netherlands. Fast, honest, and guaranteed.
            </p>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Services</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {["Screen Replacement", "Battery Replacement", "Charging Port", "Camera Repair", "Water Damage", "Software Issues"].map((s) => (
                <li key={s}>
                  <Link href="/repairs" className="transition-colors hover:text-foreground">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {[
                { label: "Book a Repair", href: "/booking/new" },
                { label: "Track Repair", href: "/track" },
                { label: "Refurbished Phones", href: "/shop" },
                { label: "Accessories", href: "/shop" },
                { label: "About Us", href: "/about" },
              ].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Contact</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                <span>Soest, Utrecht<br />Netherlands</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0" />
                <a href="tel:+31612345678" className="transition-colors hover:text-foreground">
                  +31 6 1234 5678
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p>Mon–Fri: 9:00 – 18:00</p>
                  <p>Sat: 10:00 – 16:00</p>
                  <p>Sun: Closed</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t pt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Aran Repairs. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Soest, Netherlands — Serving since 2020
          </p>
        </div>
      </div>
    </footer>
  );
}
