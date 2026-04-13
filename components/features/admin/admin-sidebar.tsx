"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Smartphone,
  Package,
  ShoppingBag,
  CreditCard,
  BarChart3,
  Settings,
  UsersRound,
  ScrollText,
  Wrench,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const navItems = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  {
    label: "Bookings",
    href: "/admin/bookings",
    icon: CalendarCheck,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  {
    label: "Devices",
    href: "/admin/devices",
    icon: Smartphone,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  {
    label: "Catalog",
    href: "/admin/catalog",
    icon: Tag,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  {
    label: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  {
    label: "Reports",
    href: "/admin/reports",
    icon: BarChart3,
    roles: ["admin", "staff", "read_only"] as UserRole[],
  },
  // Admin-only sections
  {
    label: "Users",
    href: "/admin/users",
    icon: UsersRound,
    roles: ["admin"] as UserRole[],
  },
  {
    label: "Audit Log",
    href: "/admin/audit-log",
    icon: ScrollText,
    roles: ["admin"] as UserRole[],
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    roles: ["admin"] as UserRole[],
  },
];

interface AdminSidebarProps {
  role: UserRole;
}

export function AdminSidebar({ role }: AdminSidebarProps) {
  const pathname = usePathname();

  const visibleItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-sidebar">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b px-6">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
          <Wrench className="size-4 text-primary-foreground" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-sidebar-foreground">Aran Repairs</p>
          <p className="text-xs text-muted-foreground">Admin Portal</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className="size-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
