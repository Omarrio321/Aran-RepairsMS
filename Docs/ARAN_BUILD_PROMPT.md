# Aran Smartphone Repairs — Full Build Specification

> **How to use this document:** Paste the entire contents of this file into a fresh Claude Code session (or a new Claude.ai conversation with the project files attached). Claude will use this as its complete brief for building the production version of the Aran Smartphone Repairs Management System. Do not summarize or trim it — the detail is intentional.

---

## 1. Project Context

You are building the production version of **Aran Smartphone Repairs Management System (Aran MS)** — a final-year university project for a real smartphone repair business in Soest, Netherlands. The owner is a single technician handling repairs, refurbished phone sales, and accessory sales. He needs one system that replaces phone-call-based booking, paper records, and offline-only sales.

A working **demo** already exists, built with Vite + React + TypeScript and hosted on Netlify. It uses hardcoded mock data, localStorage-based fake auth, client-side EmailJS, and client-only Stripe.js. You are **rewriting it from scratch as a real production-grade application** while preserving the existing data model concepts, the visual design language, and the feature scope. The demo repository is at `https://github.com/Omarrio321/AranMS` for visual reference only — **do not copy its file structure or its insecure auth code**. Read it for design intent, type definitions, and feature inventory.

The system has **two distinct surfaces**:

1. **Public customer website** — anyone can browse device brands and models, see repair prices, book a repair as a guest, buy refurbished phones and accessories with Stripe checkout.
2. **Admin portal** — staff log in to manage everything: bookings, customers, customer devices, products, brands/models/prices, payments, reports, users, and an audit log.

This is a final-year academic project. Code quality, security, and visual polish all matter equally. The examiner will look at the code, the schema, the deployed app, and the README.

---

## 2. Required Tech Stack (Use Exactly This)

- **Framework:** Next.js 15 with App Router, React Server Components, Server Actions, TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + shadcn/ui (initialized with the Slate base color and CSS variables enabled)
- **Icons:** lucide-react
- **Forms:** react-hook-form + zod (use `@hookform/resolvers/zod`)
- **Database & Auth & Storage:** Supabase (PostgreSQL, Supabase Auth with email/password, Supabase Storage for images), accessed via `@supabase/supabase-js` and `@supabase/ssr`
- **Payments:** Stripe — server-side `stripe` SDK for creating PaymentIntents and Checkout Sessions, `@stripe/stripe-js` and `@stripe/react-stripe-js` for the client Elements
- **Email:** Resend (server-side only, never expose the key) for booking confirmations, status updates, and order confirmations. Use `react-email` for templates.
- **Charts:** Recharts (already familiar from the demo) for the admin dashboard
- **Date handling:** date-fns
- **Tables:** TanStack Table v8 wrapped in shadcn `<DataTable>` for admin lists
- **Notifications/toasts:** Sonner (shadcn integration)
- **Deployment:** Vercel (frontend + serverless functions), Supabase Cloud (database + auth + storage)
- **Package manager:** pnpm

**Do NOT use:** EmailJS (insecure, client-side keys), client-only Stripe.js as the only payment integration, react-router-dom (Next.js App Router replaces it), localStorage for auth state (Supabase Auth handles sessions via secure cookies), `pages/` directory (App Router only).

---

## 3. Design System Instructions

**IMPORTANT — Read this before writing any UI code:**

1. **Use the `uiuxpro` skill** for all visual design decisions. Load it before building any page or component. Every page, form, table, modal, and empty state must follow its design tokens, spacing rules, color usage, typography hierarchy, and component patterns. If `uiuxpro` is not available in your environment, fall back to the `frontend-design` skill at `/mnt/skills/public/frontend-design/SKILL.md`.

2. **Visual identity:**
   - The brand is calm, professional, and trustworthy — this is a repair shop, not a flashy startup.
   - Primary accent color: a confident blue (use shadcn's slate + blue-600 as the primary). Avoid neon/pastels.
   - Generous whitespace, clear typographic hierarchy, no decoration for decoration's sake.
   - Rounded corners (`rounded-lg` for cards, `rounded-md` for inputs/buttons), subtle shadows (`shadow-sm` default, `shadow-md` on hover for interactive cards).
   - Dark mode support via `next-themes` from day one — every component must work in both light and dark.

3. **Layout patterns:**
   - Public site: top navbar + full-width hero on landing + content sections + footer.
   - Admin portal: collapsible left sidebar + top bar with user menu and notifications + main content area with breadcrumbs + page title + actions.
   - Mobile-first responsive — the admin sidebar collapses to a drawer below `lg`.

4. **Component rules:**
   - Use shadcn components for everything (Button, Card, Input, Label, Form, Dialog, Sheet, DropdownMenu, Table, Tabs, Badge, Avatar, Toast, Select, Checkbox, RadioGroup, Calendar, Popover, Command, Skeleton, Alert, Separator, ScrollArea).
   - Run `npx shadcn@latest add <component>` for each one as needed.
   - Never hand-roll a button or input — always use the shadcn primitive.
   - Tables in the admin portal must use TanStack Table with the shadcn DataTable wrapper, with column sorting, filtering, pagination, and row selection.

5. **Empty states, loading states, and error states are mandatory** for every list view, every form, and every async boundary. Use Skeleton components for loading, friendly icon + message + CTA for empty, and Alert components for errors. No raw "loading..." text anywhere.

6. **Accessibility:** every form input has a label, every icon-only button has an `aria-label`, every dialog has a title, color contrast meets WCAG AA, keyboard navigation works everywhere.

---

## 4. Database Schema (Supabase / PostgreSQL)

Create these tables as a single migration file at `supabase/migrations/0001_init.sql`. Enable Row Level Security on every table. All `id` columns are `uuid` with `default gen_random_uuid()`. All tables have `created_at timestamptz default now()` and `updated_at timestamptz default now()` with a trigger to auto-update `updated_at`.

### 4.1 Tables

**`profiles`** (extends `auth.users`)
- `id uuid primary key references auth.users(id) on delete cascade`
- `full_name text not null`
- `role text not null check (role in ('admin', 'staff', 'read_only')) default 'staff'`
- `active boolean not null default true`
- `last_login_at timestamptz`
- `phone text`
- `avatar_url text`

**`customers`** — *new feature, not in the demo*
- `id uuid primary key`
- `full_name text not null`
- `phone text not null`
- `email text`
- `address_line text`
- `city text`
- `postal_code text`
- `country text default 'Netherlands'`
- `notes text`
- `created_by uuid references profiles(id)`
- Index on `phone` and `full_name` for search

**`customer_devices`** — *new feature*
- `id uuid primary key`
- `customer_id uuid not null references customers(id) on delete cascade`
- `brand_id uuid not null references brands(id)`
- `model_id uuid not null references models(id)`
- `serial_number text` (IMEI / serial — optional but recommended)
- `color text`
- `condition_notes text`
- `nickname text` (e.g., "John's work phone")
- Index on `customer_id`

**`device_types`**
- `id uuid primary key`
- `name text not null unique` (e.g., "Smartphone", "Tablet", "Laptop", "Smartwatch", "Console")
- `slug text not null unique`
- `icon text not null` (lucide icon name)
- `sort_order int not null default 0`

**`brands`**
- `id uuid primary key`
- `device_type_id uuid not null references device_types(id)`
- `name text not null`
- `slug text not null`
- `logo_url text`
- `unique (device_type_id, slug)`

**`models`**
- `id uuid primary key`
- `brand_id uuid not null references brands(id) on delete cascade`
- `name text not null`
- `image_url text`
- `release_year int`
- `active boolean not null default true`
- `unique (brand_id, name)`

**`repair_types`**
- `id uuid primary key`
- `name text not null unique` (e.g., "Screen Replacement", "Battery", "Charging Port", "Camera", "Software")
- `description text`
- `base_duration_minutes int not null default 30`
- `icon text`

**`model_repair_prices`** — pricing matrix
- `id uuid primary key`
- `model_id uuid not null references models(id) on delete cascade`
- `repair_type_id uuid not null references repair_types(id) on delete cascade`
- `price_cents int not null`
- `currency text not null default 'EUR'`
- `active boolean not null default true`
- `unique (model_id, repair_type_id)`

**`bookings`**
- `id uuid primary key`
- `reference text not null unique` (human-readable like `ARN-2026-0001`, generate via sequence)
- `customer_id uuid references customers(id)` (nullable — guest bookings have no customer record)
- `customer_device_id uuid references customer_devices(id)` (nullable — only set when booked from a saved device)
- `customer_name text not null` (snapshot for guest bookings or historical record)
- `phone text not null`
- `email text`
- `model_id uuid not null references models(id)`
- `model_name_snapshot text not null` (preserve display name even if model is deleted)
- `brand_name_snapshot text not null`
- `total_cents int not null`
- `currency text not null default 'EUR'`
- `status text not null check (status in ('pending', 'paid', 'in_progress', 'completed', 'picked_up', 'cancelled')) default 'pending'`
- `payment_status text not null check (payment_status in ('pending', 'success', 'refunded', 'failed')) default 'pending'`
- `service_method text not null check (service_method in ('drop_off', 'pickup', 'courier')) default 'drop_off'`
- `scheduled_at timestamptz`
- `internal_notes text`
- `source text not null check (source in ('website', 'admin')) default 'website'` (where the booking came from)
- `created_by uuid references profiles(id)` (set when admin creates it)

**`booking_items`** — line items, since one booking can include multiple repairs
- `id uuid primary key`
- `booking_id uuid not null references bookings(id) on delete cascade`
- `repair_type_id uuid not null references repair_types(id)`
- `repair_name_snapshot text not null`
- `price_cents int not null`

**`products`** (refurbished phones + accessories)
- `id uuid primary key`
- `sku text not null unique`
- `name text not null`
- `category text not null check (category in ('refurbished_phone', 'accessory', 'audio', 'power'))`
- `brand text`
- `model text`
- `description text`
- `price_cents int not null`
- `stock int not null default 0`
- `condition text check (condition in ('like_new', 'good', 'fair', 'na'))`
- `status text not null check (status in ('active', 'hidden')) default 'active'`
- `image_url text`

**`orders`**
- `id uuid primary key`
- `order_number text not null unique` (e.g., `ORD-2026-0001`)
- `customer_id uuid references customers(id)`
- `customer_name text not null`
- `customer_email text not null`
- `address_line text not null`
- `city text not null`
- `postal_code text not null`
- `total_cents int not null`
- `status text not null check (status in ('processing', 'shipped', 'delivered', 'cancelled')) default 'processing'`
- `stripe_payment_intent_id text`

**`order_items`**
- `id uuid primary key`
- `order_id uuid not null references orders(id) on delete cascade`
- `product_id uuid references products(id)`
- `product_name_snapshot text not null`
- `unit_price_cents int not null`
- `quantity int not null check (quantity > 0)`

**`payments`** (transaction ledger for both bookings and orders)
- `id uuid primary key`
- `reference_id text not null` (booking reference or order number)
- `type text not null check (type in ('booking', 'order'))`
- `customer_name text not null`
- `amount_cents int not null`
- `currency text not null default 'EUR'`
- `status text not null check (status in ('pending', 'success', 'refunded', 'failed'))`
- `provider text not null check (provider in ('stripe', 'cash', 'card_terminal'))`
- `stripe_payment_intent_id text`
- `notes text`

**`audit_logs`**
- `id uuid primary key`
- `actor_id uuid references profiles(id)`
- `actor_name text not null`
- `action text not null` (e.g., `BOOKING_STATUS_UPDATED`, `CUSTOMER_CREATED`, `LOGIN`)
- `entity_type text` (e.g., `booking`, `customer`, `product`)
- `entity_id text`
- `details jsonb`

### 4.2 Row Level Security policies

- **`profiles`**: users can read their own row; admins can read/write all rows.
- **`customers`, `customer_devices`, `bookings`, `booking_items`, `orders`, `order_items`, `payments`, `audit_logs`**: only authenticated users with role `admin` or `staff` can read/write. `read_only` role can SELECT only. Public/anon role can INSERT into `bookings`, `booking_items`, `orders`, `order_items` for guest checkout, but only via Server Actions (use the service role key on the server, never expose anon write directly to these tables — write a Postgres function or do all writes via Server Actions with service role).
- **`device_types`, `brands`, `models`, `repair_types`, `model_repair_prices`, `products`**: public SELECT for anyone (so the public website can browse). INSERT/UPDATE/DELETE restricted to `admin`.

### 4.3 Helpful Postgres functions

- A trigger function `set_updated_at()` that sets `updated_at = now()` on UPDATE for every table that has it.
- A sequence-based function `generate_booking_reference()` returning `ARN-YYYY-NNNN` and same for orders.
- An RPC function `create_booking_with_items(...)` that inserts the booking and its line items in a single transaction, callable from Server Actions.

### 4.4 Seed data

Create `supabase/seed.sql` with realistic seed data:
- 5 device types (Smartphone, Tablet, Laptop, Smartwatch, Console)
- ~8 brands (Apple, Samsung, Google, Xiaomi, OnePlus, Huawei, Sony, Microsoft)
- ~30 models spread across brands
- 8 repair types (Screen, Battery, Charging Port, Back Glass, Camera, Speaker, Water Damage, Software)
- ~150 model_repair_prices entries
- ~12 sample products
- 1 admin user (instructions in README for how to create it via Supabase Auth dashboard, then INSERT into profiles)

---

## 5. Authentication

- Use **Supabase Auth** with email + password. Disable signup from the public website — only existing admins can create new staff accounts from inside the admin portal (via Supabase Admin API in a Server Action using the service role key).
- Set up `@supabase/ssr` properly with three helpers: `lib/supabase/client.ts` (browser), `lib/supabase/server.ts` (server components / actions), and `middleware.ts` (refreshes the auth cookie on every request).
- Protect the entire `/admin/*` route group with a layout that checks `auth.getUser()` server-side and redirects to `/login` if not authenticated. Also check the `profiles.role` and `profiles.active` fields — inactive users get logged out immediately, `read_only` users see read-only UI (no edit/delete buttons), `staff` and `admin` get full functionality with admin-only sections (Users management, Settings) hidden from staff.
- Login page at `/login`. After login, redirect to `/admin`. After logout, redirect to `/`.
- Password reset flow via Supabase magic link emails.
- Update `profiles.last_login_at` after each successful login via a Server Action.
- Log every login/logout to `audit_logs`.

---

## 6. Application Routes

```
app/
├── (public)/
│   ├── layout.tsx                    # Public navbar + footer
│   ├── page.tsx                      # Landing — hero, services, brands grid, refurbished products, testimonials, CTA
│   ├── repairs/
│   │   ├── page.tsx                  # All device types
│   │   ├── [deviceType]/page.tsx     # Brands for a device type
│   │   ├── [deviceType]/[brand]/page.tsx          # Models for a brand
│   │   └── [deviceType]/[brand]/[model]/page.tsx  # Repair options + prices for a specific model
│   ├── shop/
│   │   ├── page.tsx                  # Product grid with category filter
│   │   └── [productId]/page.tsx      # Product detail page
│   ├── booking/
│   │   ├── new/page.tsx              # Multi-step booking form (device → repairs → service method → contact → review)
│   │   └── confirmed/[reference]/page.tsx   # Booking confirmation page
│   ├── checkout/
│   │   ├── page.tsx                  # Cart + Stripe Elements
│   │   └── success/page.tsx          # Order confirmation
│   ├── track/page.tsx                # Customer enters reference + phone to check booking status
│   └── about/page.tsx
├── login/page.tsx
├── admin/
│   ├── layout.tsx                    # Auth-protected sidebar layout
│   ├── page.tsx                      # Dashboard — KPIs, recent bookings, recent orders, charts
│   ├── bookings/
│   │   ├── page.tsx                  # DataTable of all bookings, filters by status/date/source
│   │   ├── new/page.tsx              # Admin-created booking (uses customer + customer_device flow)
│   │   └── [id]/page.tsx             # Booking detail — edit status, add internal notes, view payment, send updates
│   ├── customers/
│   │   ├── page.tsx                  # DataTable of all customers, search by name/phone
│   │   ├── new/page.tsx              # Create customer form
│   │   └── [id]/page.tsx             # Customer detail — info + saved devices + booking history + order history
│   ├── devices/
│   │   ├── page.tsx                  # All saved customer_devices across all customers, with "Book Repair" action per row
│   │   └── [id]/page.tsx             # Device detail — booking history for this specific device + Book Repair button
│   ├── catalog/
│   │   ├── page.tsx                  # Tabs: Device Types | Brands | Models | Repair Types | Pricing Matrix
│   ├── products/
│   │   ├── page.tsx                  # DataTable of products
│   │   ├── new/page.tsx
│   │   └── [id]/page.tsx
│   ├── orders/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── payments/page.tsx             # Transaction ledger
│   ├── reports/page.tsx              # Revenue charts, top repairs, top models, by date range
│   ├── users/page.tsx                # Admin only — staff management
│   ├── audit-log/page.tsx            # Admin only
│   └── settings/page.tsx             # Shop info, working hours, notification preferences
└── api/
    └── stripe/
        └── webhook/route.ts          # Stripe webhook handler — updates payment + booking/order status
```

---

## 7. Critical Feature: Customer & Device CRM Flow (NEW — not in the demo)

This is the **most important new feature** the owner requested. Build it carefully.

**Use case:** A repeat customer walks into the shop. The admin wants to:

1. Find the existing customer by phone or name (or create a new one if first visit).
2. See all the devices already saved for that customer.
3. If the device they brought is already saved, click it and book a repair in one step. If it's a new device, add it to the customer's profile first, then book.

### Flow A — "Book repair from a saved device"

1. Admin clicks **Devices** in the sidebar → sees a DataTable of all `customer_devices` joined with customer name and brand/model.
2. Each row has columns: Customer Name, Phone, Brand, Model, Serial, Last Repair, Actions.
3. Actions column has a **"Book Repair"** button per row.
4. Clicking it opens a Sheet (slide-over panel) with the booking form **pre-filled** with: customer name, phone, email, brand, model. Admin only needs to pick repairs, set service method, optionally schedule a date, and click Create Booking.
5. On submit, a Server Action creates the booking with `customer_id`, `customer_device_id`, and `source = 'admin'` set, generates a reference number, and writes an audit log entry.
6. Show a success toast with a link to the new booking detail page.

### Flow B — "Add a new customer with their device, then book"

1. Admin clicks **Customers → New Customer**.
2. Form: full name, phone (required), email, address. Submit.
3. On the customer detail page, an **"Add Device"** button opens a Sheet with: Brand select, Model select (filtered by brand), Serial number, Color, Condition notes, Nickname.
4. Saved devices appear as cards on the customer detail page, each with a **"Book Repair"** button that does the same as Flow A.

### Flow C — "Quick book for a walk-in" (no saved customer)

1. Admin clicks **Bookings → New Booking**.
2. Form has a customer search input at the top with two options: **Search existing** or **Walk-in (don't save)**.
3. If "Search existing": typeahead Combobox queries the `customers` table by name or phone. Selecting a customer shows their saved devices below to pick from.
4. If "Walk-in": just type name and phone, no record saved. Booking is created with no `customer_id`.
5. There's also an option **"Save as new customer"** checkbox that creates a customer record alongside the booking.

### Implementation notes

- The Customer search Combobox should debounce queries (300ms) and call a Server Action that does a `ilike` query on `full_name` and `phone`.
- The device Sheet should show a preview card of the selected brand/model with the image.
- Always set `customer_id` and `customer_device_id` on the booking when available — these are the joins that make the customer history view possible.

---

## 8. Public Booking Flow

For the public website, customers should not need an account. The flow is:

1. Landing page → click "Book a Repair".
2. **Step 1 — Device:** Select device type (icons grid) → select brand (logo grid) → select specific model (image cards).
3. **Step 2 — Repairs:** Show all active repair types for that model with prices. Customer ticks one or more. Running total shown.
4. **Step 3 — Service method:** Drop-off / Pickup / Courier (radio cards with descriptions).
5. **Step 4 — Schedule:** Calendar to pick a preferred date (optional).
6. **Step 5 — Contact:** Name, phone, email. Optional notes.
7. **Step 6 — Review:** Summary of everything + total + Terms checkbox.
8. **Submit:** Server Action creates booking with `source='website'` and `payment_status='pending'`. Generates reference. Sends confirmation email via Resend. Redirects to `/booking/confirmed/[reference]`.
9. Confirmation page shows the reference, what to expect next, and a "Save this reference" reminder.

Use a stepper component at the top showing progress through the 6 steps. State is managed with `useState` in a client component for the wizard, then submitted to a Server Action at the end.

---

## 9. Stripe Integration (Real, Not Demo)

- Use Stripe **Checkout Sessions** for the shop (simpler, hosted by Stripe — fewer PCI concerns).
- For booking deposits or "pay now" on bookings, use **Payment Intents + Stripe Elements** embedded in your own page.
- All Stripe API calls happen in **Server Actions** or **Route Handlers** — never expose the secret key to the client.
- Set up the Stripe **webhook** at `/api/stripe/webhook` to listen for `checkout.session.completed`, `payment_intent.succeeded`, `payment_intent.payment_failed`, and `charge.refunded`. On each event, update the relevant booking/order/payment row.
- Verify webhook signatures using `stripe.webhooks.constructEvent`.
- Store `stripe_payment_intent_id` on bookings, orders, and payments for traceability.
- Test with Stripe's test keys and the test card `4242 4242 4242 4242`.
- **Currency:** EUR. All amounts stored in cents as `int`.
- For walk-in cash payments and card terminal payments handled in-shop, the admin should be able to manually mark a booking as paid with provider `cash` or `card_terminal` — no Stripe call, just a `payments` row inserted.

---

## 10. Email (Resend)

- Set up Resend with a verified domain (or use Resend's onboarding domain for development).
- Templates (built with `react-email`):
  1. **Booking confirmation** — sent on booking creation. Contains reference, list of repairs, total, what to expect next, contact info.
  2. **Booking status update** — sent when admin changes status to In Progress, Completed, or Picked Up. Different copy per status.
  3. **Order confirmation** — sent on successful Stripe checkout for shop orders.
  4. **Order shipped** — sent when admin marks order as shipped.
  5. **Password reset** — handled by Supabase Auth's built-in flow.
- All emails sent via Server Actions. Never call Resend from the browser.
- Email sending failures should be logged but should not block the main action (booking still gets created even if email fails — show a toast warning to the admin if applicable).

---

## 11. Build Order (Phases)

Build in this order — each phase should result in a working, deployable app.

**Phase 1 — Foundation (Day 1)**
- Init Next.js 15 project with TypeScript, Tailwind, ESLint, App Router, pnpm.
- Init shadcn/ui. Add: button, card, input, label, form, dialog, sheet, dropdown-menu, table, tabs, badge, avatar, sonner, select, checkbox, radio-group, calendar, popover, command, skeleton, alert, separator, scroll-area.
- Set up `next-themes` for dark mode.
- Configure ESLint + Prettier.
- Create the folder structure from section 6 (empty pages with placeholder content).
- Push to a fresh GitHub repo.
- Set up Vercel project, connect repo, deploy. Confirm "Hello World" loads on the Vercel URL.

**Phase 2 — Supabase + Auth (Day 2)**
- Create Supabase project.
- Write the migration from section 4. Run it.
- Write the seed file. Run it.
- Set up `lib/supabase/{client,server,middleware}.ts`.
- Add `middleware.ts` at the project root.
- Build the `/login` page with Supabase Auth.
- Build the `/admin` layout that protects routes and reads the profile.
- Add environment variables to Vercel.
- Create one admin user manually via Supabase dashboard, INSERT a profile row for them.
- Confirm login works on Vercel.

**Phase 3 — Catalog & Public Browsing (Days 3–4)**
- Build the public landing page using the `uiuxpro` skill design.
- Build the repair browsing flow: `/repairs → [deviceType] → [brand] → [model]` pages, all as Server Components fetching from Supabase.
- Build the admin Catalog page with tabs for managing device types, brands, models, repair types, and the pricing matrix. Pricing matrix is a special editable grid.

**Phase 4 — Bookings (Days 5–7)**
- Build the public 6-step booking wizard.
- Build the admin Bookings DataTable with filters.
- Build the admin booking detail page with status update and internal notes.
- Wire up the Resend booking confirmation email.

**Phase 5 — Customers + Devices CRM (Days 8–10)** ⭐ critical feature
- Build `/admin/customers` list, new customer form, customer detail page.
- Build the "Add Device" sheet.
- Build `/admin/devices` page.
- Build the "Book Repair from Device" sheet flow.
- Build the customer search Combobox for `/admin/bookings/new`.
- Add booking history sections to the customer detail page.

**Phase 6 — Shop & Stripe (Days 11–13)**
- Build the public `/shop` and product detail pages.
- Build a cart (use Zustand or React Context for cart state — it's client-side only until checkout).
- Implement Stripe Checkout Session creation in a Server Action.
- Build `/api/stripe/webhook/route.ts`.
- Build admin `/admin/products` CRUD.
- Build admin `/admin/orders` list and detail.
- Test full purchase flow with Stripe test cards.

**Phase 7 — Payments & Reports (Days 14–15)**
- Build admin `/admin/payments` ledger page.
- Build the manual "mark as paid" flow for cash/card terminal.
- Build `/admin/reports` with Recharts: revenue over time, top repairs, top models, bookings by status.
- Build the admin dashboard `/admin` with KPI cards and recent activity.

**Phase 8 — Users, Audit, Settings, Polish (Days 16–18)**
- Build admin `/admin/users` (admin-only) using Supabase Admin API in a Server Action.
- Build `/admin/audit-log` page.
- Build `/admin/settings` page.
- Add comprehensive empty states, loading states, error states everywhere.
- Add all email templates and wire them up.
- Add the public `/track` page for customers to check booking status.
- Run through every page on mobile and fix responsive issues.
- Test dark mode on every page.

**Phase 9 — README, screenshots, final QA (Day 19)**
- Write a comprehensive README with architecture diagram, setup instructions, env var list, deployment instructions, screenshots.
- Take screenshots for the final report.
- Run through every user flow end-to-end on the deployed Vercel URL.
- Fix any bugs.

---

## 12. Environment Variables

Document all required env vars in `.env.example`:

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# Resend
RESEND_API_KEY=
RESEND_FROM_EMAIL=bookings@aranrepairs.example

# App
NEXT_PUBLIC_APP_URL=https://your-vercel-url.vercel.app
```

---

## 13. Code Quality Standards

- **TypeScript strict mode on.** No `any` unless absolutely necessary, and if used, comment why.
- **Generate database types** from Supabase using `supabase gen types typescript` and check `lib/supabase/database.types.ts` into the repo.
- **Validation:** every Server Action validates its input with Zod before touching the database. Return typed errors.
- **Error handling:** Server Actions return `{ data, error }` objects. Pages handle both states.
- **No console.log** left in production code.
- **No commented-out code.** Delete it.
- **Folder conventions:** `components/ui/` for shadcn primitives, `components/features/<feature>/` for feature-specific components, `lib/` for utilities and clients, `app/` for routes, `types/` for shared types.
- **Server Actions:** put them next to the page that uses them in a file called `actions.ts`, or in `app/_actions/<feature>.ts` for shared ones. Always start the file with `'use server'`.
- **Naming:** kebab-case for folders and files (except React components which are PascalCase), camelCase for variables and functions, PascalCase for types and components, SCREAMING_SNAKE for constants.
- **Comments:** comment the *why*, not the *what*. The code should explain itself.

---

## 14. README Requirements

The README must include:

1. Project title, one-paragraph summary, screenshot of the dashboard.
2. Live demo URL (Vercel).
3. Tech stack list with versions.
4. Architecture diagram (use Mermaid in markdown).
5. Database schema diagram (Mermaid ER diagram).
6. Feature list with screenshots.
7. Local setup: clone, `pnpm install`, env vars, Supabase setup steps, Stripe setup steps, Resend setup steps, run dev.
8. Deployment instructions for Vercel.
9. How to create the first admin user.
10. License (MIT).
11. Author credit.

---

## 15. Acceptance Criteria

The build is considered complete when:

- [ ] The app deploys cleanly to Vercel with zero build errors.
- [ ] An admin can log in, log out, and sessions persist correctly across page refreshes.
- [ ] An admin can perform full CRUD on customers, customer devices, brands, models, repair types, the pricing matrix, products, bookings, and orders.
- [ ] An admin can create a customer, add a device to that customer, then book a repair for that device in three clicks. ⭐
- [ ] The public website loads quickly, looks polished, and works on mobile.
- [ ] A guest can complete the 6-step booking wizard and receive a confirmation email.
- [ ] A guest can buy a product through Stripe Checkout with the test card and receive a confirmation email.
- [ ] The Stripe webhook correctly updates payment status when a test payment completes.
- [ ] The admin dashboard shows real KPIs from the database.
- [ ] The audit log records all significant admin actions.
- [ ] Dark mode works on every page.
- [ ] Every list view has empty state, loading state, and error state.
- [ ] Row Level Security is enabled and tested — a non-admin user cannot read customer data.
- [ ] Lighthouse score on the public landing page: Performance ≥90, Accessibility ≥95, SEO ≥95, Best Practices ≥95.
- [ ] No TypeScript errors, no ESLint errors.
- [ ] README is complete with screenshots.

---

## 16. Final Instructions to Claude (the assistant building this)

1. **Read this entire document before writing any code.** Do not skim.
2. **Load the `uiuxpro` skill at the start of every UI-building session.** If unavailable, fall back to `frontend-design`. Do not invent design tokens — use the skill's tokens.
3. **Build phase by phase.** Do not jump ahead. Each phase must be working and committable before moving to the next.
4. **Ask the user (Omar) clarifying questions ONLY when blocked by genuine ambiguity.** Otherwise, make a reasonable decision, note it in a comment, and keep moving.
5. **Commit often** with clear messages: `feat(bookings): add public booking wizard step 1`, `fix(auth): handle expired session redirect`, etc. Conventional Commits format.
6. **Show your work.** When you finish a phase, summarize what was built, paste the file tree, and tell Omar what to test before approving the next phase.
7. **Never** use mock data in production code. If you need fake data temporarily, put it in `supabase/seed.sql` so it lives in the database.
8. **Never** put secrets in client components or commit `.env.local`.
9. **When in doubt about Next.js patterns**, prefer Server Components, Server Actions, and revalidation tags over client-side fetching and mutation.
10. The user is a final-year IT student. Explain non-obvious choices briefly so the project is also a learning artifact. He should be able to defend every line of code in his viva.

---

**End of specification. Begin with Phase 1.**
