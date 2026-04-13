# Aran Smartphone Repairs — Management System

A full-stack repair shop management system built for **Aran Smartphone Repairs**, a solo technician business based in Soest, Netherlands. The system replaces phone-based booking, paper records, and offline sales with a professional web platform.

---

## Live Demo

> Deploy to Vercel and update this link after setting environment variables.

---

## Features

### Public Customer Website
- **Landing page** — hero section, service cards, refurbished products teaser, trust signals
- **Repair catalog** — browse by device type → brand → model → repair type with live pricing
- **6-step booking wizard** — device selection, repair checklist, service method (drop-off/pickup/courier), optional date, contact form, review & submit
- **Repair tracker** — look up booking status by reference number + phone
- **Online shop** — browse & purchase refurbished phones and accessories
- **Stripe checkout** — hosted Stripe payment page with order confirmation email
- **About page** — shop story, opening hours, contact info

### Admin Portal (Auth-protected)
- **Dashboard** — KPI cards (revenue, bookings, orders, customers) + recent activity
- **Bookings CRM** — full booking lifecycle management with status updates
  - Walk-in & admin-created bookings
  - Internal notes
  - Status email triggers
- **Customer CRM** — customer profiles with linked devices and booking/order history
- **Device management** — track customer devices by brand/model/serial
- **Catalog management** — device types, brands, models, repair types, pricing matrix
- **Products** — full CRUD for shop products with image, condition, stock, pricing
- **Orders** — Stripe order management with status control
- **Payments** — transaction ledger with manual cash/card-terminal payment logging
- **Reports** — revenue trends (line chart), bookings by status (bar chart), top repair types (pie chart), top 10 models table
- **User management** — create/deactivate staff accounts with role-based access
- **Audit log** — every admin action logged with actor, timestamp, and entity reference
- **Settings** — shop information and service integration status

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router, RSC, Server Actions) | 16.2.3 |
| Language | TypeScript (strict) | 5.x |
| Styling | Tailwind CSS v4 + shadcn/ui (Slate base) | 4.x |
| Icons | lucide-react | latest |
| Forms | react-hook-form + zod + @hookform/resolvers | latest |
| Auth & DB | Supabase (PostgreSQL + Auth + RLS) | @supabase/supabase-js v2 |
| Payments | Stripe (Checkout Sessions + webhooks) | 22.x |
| Email | Resend + react-email | — |
| Charts | Recharts | 3.x |
| Cart state | Zustand (persisted) | 5.x |
| Toasts | Sonner | latest |
| Dark mode | next-themes | latest |
| Package manager | pnpm | 10.x |
| Deployment | Vercel | — |

---

## Architecture Diagram

```mermaid
graph TB
    subgraph Public["Public Website"]
        LP[Landing Page]
        RC[Repair Catalog]
        BW[Booking Wizard]
        SH[Shop]
        CO[Checkout]
        TR[Repair Tracker]
    end

    subgraph Admin["Admin Portal (Auth-protected)"]
        DB[Dashboard]
        BK[Bookings]
        CU[Customers]
        PR[Products]
        OR[Orders]
        PA[Payments]
        RE[Reports]
        CA[Catalog]
        US[Users]
    end

    subgraph Backend["Server Actions + API Routes"]
        SA[Server Actions]
        WH[Stripe Webhook]
    end

    subgraph Services["External Services"]
        SB[(Supabase\nPostgreSQL + Auth)]
        ST[Stripe]
        RS[Resend Email]
    end

    Public --> SA
    Admin --> SA
    SA --> SB
    SA --> ST
    SA --> RS
    WH --> SB
    ST --> WH
```

---

## Database Schema

```mermaid
erDiagram
    profiles {
        uuid id PK
        text full_name
        text role
        boolean active
    }
    device_types {
        uuid id PK
        text name
        text slug
        text icon
        int sort_order
    }
    brands {
        uuid id PK
        text name
        text slug
        uuid device_type_id FK
        text logo_url
    }
    models {
        uuid id PK
        text name
        uuid brand_id FK
        int release_year
        boolean active
    }
    repair_types {
        uuid id PK
        text name
        text description
        int base_duration_minutes
        text icon
    }
    model_repair_prices {
        uuid id PK
        uuid model_id FK
        uuid repair_type_id FK
        int price_cents
        text currency
        boolean active
    }
    customers {
        uuid id PK
        text full_name
        text phone
        text email
        text city
        text address
    }
    customer_devices {
        uuid id PK
        uuid customer_id FK
        uuid brand_id FK
        uuid model_id FK
        text serial_number
        text color
        text condition
        text nickname
    }
    bookings {
        uuid id PK
        text reference
        uuid customer_id FK
        uuid customer_device_id FK
        text status
        text service_method
        text payment_status
        text source
        text internal_notes
    }
    booking_items {
        uuid id PK
        uuid booking_id FK
        uuid repair_type_id FK
        text repair_name_snapshot
        int price_cents
    }
    products {
        uuid id PK
        text sku
        text name
        text category
        text brand
        int price_cents
        int stock
        text condition
        text status
        text image_url
    }
    orders {
        uuid id PK
        text order_number
        uuid customer_id FK
        text status
        text payment_status
        int total_cents
        text stripe_session_id
    }
    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        text product_name_snapshot
        int price_cents
        int quantity
    }
    payments {
        uuid id PK
        uuid booking_id FK
        uuid order_id FK
        int amount_cents
        text provider
        text status
        text stripe_payment_intent_id
    }
    audit_logs {
        uuid id PK
        uuid actor_id FK
        text action
        text entity_type
        text entity_id
        jsonb metadata
    }

    brands ||--o{ models : "has"
    device_types ||--o{ brands : "has"
    models ||--o{ model_repair_prices : "has"
    repair_types ||--o{ model_repair_prices : "has"
    customers ||--o{ customer_devices : "owns"
    customers ||--o{ bookings : "makes"
    customer_devices ||--o{ bookings : "used in"
    bookings ||--o{ booking_items : "contains"
    repair_types ||--o{ booking_items : "referenced by"
    customers ||--o{ orders : "places"
    orders ||--o{ order_items : "contains"
    products ||--o{ order_items : "referenced by"
    bookings ||--o{ payments : "paid via"
    orders ||--o{ payments : "paid via"
    profiles ||--o{ audit_logs : "creates"
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- pnpm (`npm install -g pnpm`)
- Supabase CLI (`npm install -g supabase`)
- Stripe CLI (for local webhook testing)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd aran-repairs
pnpm install
```

### 2. Create Environment File

```bash
cp .env.example .env.local
```

Fill in all values in `.env.local` (see [Environment Variables](#environment-variables) below).

### 3. Set Up Supabase

```bash
# Link to your Supabase project
supabase login
supabase link --project-ref YOUR_PROJECT_REF

# Run database migrations
supabase db push

# Seed initial data (device types, brands, models, repair types, products)
supabase db execute --file supabase/seed.sql
```

### 4. Set Up Stripe Webhook (local dev)

```bash
# Install Stripe CLI: https://stripe.com/docs/stripe-cli
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
# Copy the webhook signing secret into STRIPE_WEBHOOK_SECRET in .env.local
```

### 5. Create First Admin User

1. Go to your Supabase Dashboard → Authentication → Users → Add User
2. Enter email + password
3. In the Table Editor, insert a row in `profiles`:
   ```sql
   INSERT INTO profiles (id, full_name, role, active)
   VALUES ('<user-uuid-from-auth>', 'Admin Name', 'admin', true);
   ```

### 6. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) — public site
Open [http://localhost:3000/admin](http://localhost:3000/admin) — admin portal (requires login)

---

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Resend (email)
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=bookings@yourdomain.com

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Vercel Deployment

1. Push to GitHub
2. Import repo in Vercel
3. Add all environment variables in Vercel project settings
4. Add Stripe production webhook: `https://your-app.vercel.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `payment_intent.payment_failed`, `charge.refunded`
5. Deploy — Vercel auto-deploys on every push to `main`

---

## Project Structure

```
aran-repairs/
├── app/
│   ├── (public)/          # Public customer website
│   │   ├── page.tsx       # Landing page
│   │   ├── repairs/       # Repair catalog (device → brand → model → price)
│   │   ├── shop/          # Product shop + detail pages
│   │   ├── booking/       # 6-step booking wizard + confirmation
│   │   ├── checkout/      # Stripe checkout + success page
│   │   ├── track/         # Booking status tracker
│   │   └── about/         # About page
│   ├── admin/             # Admin portal (auth-protected)
│   │   ├── page.tsx       # Dashboard with KPIs
│   │   ├── bookings/      # Bookings list + detail + new
│   │   ├── customers/     # Customer CRM + devices
│   │   ├── devices/       # All devices list
│   │   ├── catalog/       # Catalog management (5 tabs)
│   │   ├── products/      # Product CRUD
│   │   ├── orders/        # Order management
│   │   ├── payments/      # Payment ledger
│   │   ├── reports/       # Recharts analytics
│   │   ├── users/         # Staff management
│   │   ├── audit-log/     # Audit trail
│   │   └── settings/      # Shop info
│   ├── api/
│   │   └── stripe/webhook/ # Stripe webhook handler
│   └── _actions/          # Server Actions (bookings, customers, products, orders, payments, catalog)
├── components/
│   ├── ui/                # shadcn/ui primitives (auto-generated)
│   └── features/
│       ├── admin/         # Sidebar, topbar, data tables, skeletons, error boundaries
│       ├── bookings/      # Book-repair sheet, admin booking form
│       ├── customers/     # Add-device sheet, customer form
│       ├── shop/          # Product cards, cart sheet
│       └── shared/        # Public navbar, cart provider
├── lib/
│   ├── supabase/          # Browser + server Supabase clients
│   ├── stripe.ts          # Stripe server client (lazy init)
│   ├── cart-store.ts      # Zustand cart (persisted)
│   └── utils.ts           # formatCurrency, formatDateTime, cn
├── emails/                # react-email templates
├── supabase/
│   ├── migrations/        # Database schema (0001_init.sql)
│   └── seed.sql           # Sample data
└── types/
    └── index.ts           # ActionResult<T>, shared types
```

---

## Key Design Decisions

1. **Server Components by default** — data fetching happens server-side; client components only for interactive forms, charts, and sheets
2. **Service Role for writes** — all guest-facing mutations (booking creation, order creation) use the Supabase service role key inside Server Actions, never exposing it client-side
3. **Snapshot columns** — `repair_name_snapshot`, `product_name_snapshot` preserve display names in booking/order items even if catalog items are later renamed or deleted
4. **Lazy Stripe initialization** — `lib/stripe.ts` uses a Proxy to avoid throwing at build time when `STRIPE_SECRET_KEY` is not set
5. **Zod v4 + react-hook-form** — `z.output<typeof schema>` used as the form type parameter to correctly handle `z.coerce` fields; `zodResolver` cast with `as any` for the known input/output type mismatch in coerce schemas
6. **`loading.tsx` + `error.tsx` everywhere** — every admin route segment has a skeleton loading state and error boundary

---

## Acceptance Criteria

- [x] Deploys to Vercel with zero build errors
- [x] Admin login/logout with persistent sessions
- [x] Full CRUD: customers, devices, brands, models, repair types, pricing, products, bookings, orders
- [x] Admin creates customer → adds device → books repair in 3 clicks
- [x] Guest completes 6-step booking wizard → confirmation page
- [x] Guest buys product via Stripe test card → success page
- [x] Stripe webhook updates payment + order status
- [x] Admin dashboard shows real KPIs
- [x] Audit log records all significant admin actions
- [x] Dark mode on every page
- [x] Every list view has loading skeleton state
- [x] Every route segment has error boundary
- [x] Zero TypeScript errors (`tsc --noEmit`)
- [x] Zero ESLint errors

---

## Author

Built as a final-year university project by [Your Name].

MIT License
