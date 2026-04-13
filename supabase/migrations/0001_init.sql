-- ============================================================
-- Aran Smartphone Repairs — Initial Migration
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- UTILITY: auto-update updated_at on every row update
-- ============================================================
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- SEQUENCES: human-readable reference numbers
-- ============================================================
create sequence if not exists booking_seq start 1;
create sequence if not exists order_seq start 1;

-- ============================================================
-- TABLE: profiles (extends auth.users)
-- ============================================================
create table profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  full_name      text not null,
  role           text not null default 'staff'
                   check (role in ('admin', 'staff', 'read_only')),
  active         boolean not null default true,
  last_login_at  timestamptz,
  phone          text,
  avatar_url     text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: device_types
-- ============================================================
create table device_types (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  slug        text not null unique,
  icon        text not null,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger trg_device_types_updated_at
  before update on device_types
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: brands
-- ============================================================
create table brands (
  id             uuid primary key default gen_random_uuid(),
  device_type_id uuid not null references device_types(id) on delete cascade,
  name           text not null,
  slug           text not null,
  logo_url       text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (device_type_id, slug)
);

create trigger trg_brands_updated_at
  before update on brands
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: models
-- ============================================================
create table models (
  id            uuid primary key default gen_random_uuid(),
  brand_id      uuid not null references brands(id) on delete cascade,
  name          text not null,
  image_url     text,
  release_year  int,
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (brand_id, name)
);

create trigger trg_models_updated_at
  before update on models
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: repair_types
-- ============================================================
create table repair_types (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null unique,
  description           text,
  base_duration_minutes int  not null default 30,
  icon                  text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create trigger trg_repair_types_updated_at
  before update on repair_types
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: model_repair_prices (pricing matrix)
-- ============================================================
create table model_repair_prices (
  id             uuid primary key default gen_random_uuid(),
  model_id       uuid not null references models(id) on delete cascade,
  repair_type_id uuid not null references repair_types(id) on delete cascade,
  price_cents    int  not null,
  currency       text not null default 'EUR',
  active         boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (model_id, repair_type_id)
);

create trigger trg_model_repair_prices_updated_at
  before update on model_repair_prices
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: customers
-- ============================================================
create table customers (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null,
  phone         text not null,
  email         text,
  address_line  text,
  city          text,
  postal_code   text,
  country       text default 'Netherlands',
  notes         text,
  created_by    uuid references profiles(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index idx_customers_phone     on customers (phone);
create index idx_customers_full_name on customers using gin (to_tsvector('simple', full_name));

create trigger trg_customers_updated_at
  before update on customers
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: customer_devices
-- ============================================================
create table customer_devices (
  id               uuid primary key default gen_random_uuid(),
  customer_id      uuid not null references customers(id) on delete cascade,
  brand_id         uuid not null references brands(id),
  model_id         uuid not null references models(id),
  serial_number    text,
  color            text,
  condition_notes  text,
  nickname         text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index idx_customer_devices_customer_id on customer_devices (customer_id);

create trigger trg_customer_devices_updated_at
  before update on customer_devices
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: bookings
-- ============================================================
create table bookings (
  id                    uuid primary key default gen_random_uuid(),
  reference             text not null unique,
  customer_id           uuid references customers(id),
  customer_device_id    uuid references customer_devices(id),
  customer_name         text not null,
  phone                 text not null,
  email                 text,
  model_id              uuid not null references models(id),
  model_name_snapshot   text not null,
  brand_name_snapshot   text not null,
  total_cents           int  not null,
  currency              text not null default 'EUR',
  status                text not null default 'pending'
                          check (status in ('pending','paid','in_progress','completed','picked_up','cancelled')),
  payment_status        text not null default 'pending'
                          check (payment_status in ('pending','success','refunded','failed')),
  service_method        text not null default 'drop_off'
                          check (service_method in ('drop_off','pickup','courier')),
  scheduled_at          timestamptz,
  internal_notes        text,
  source                text not null default 'website'
                          check (source in ('website','admin')),
  created_by            uuid references profiles(id),
  stripe_payment_intent_id text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index idx_bookings_customer_id on bookings (customer_id);
create index idx_bookings_status      on bookings (status);
create index idx_bookings_created_at  on bookings (created_at desc);

create trigger trg_bookings_updated_at
  before update on bookings
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: booking_items
-- ============================================================
create table booking_items (
  id                   uuid primary key default gen_random_uuid(),
  booking_id           uuid not null references bookings(id) on delete cascade,
  repair_type_id       uuid not null references repair_types(id),
  repair_name_snapshot text not null,
  price_cents          int  not null,
  created_at           timestamptz not null default now()
);

create index idx_booking_items_booking_id on booking_items (booking_id);

-- ============================================================
-- TABLE: products
-- ============================================================
create table products (
  id          uuid primary key default gen_random_uuid(),
  sku         text not null unique,
  name        text not null,
  category    text not null
                check (category in ('refurbished_phone','accessory','audio','power')),
  brand       text,
  model       text,
  description text,
  price_cents int  not null,
  stock       int  not null default 0,
  condition   text check (condition in ('like_new','good','fair','na')),
  status      text not null default 'active'
                check (status in ('active','hidden')),
  image_url   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger trg_products_updated_at
  before update on products
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: orders
-- ============================================================
create table orders (
  id                       uuid primary key default gen_random_uuid(),
  order_number             text not null unique,
  customer_id              uuid references customers(id),
  customer_name            text not null,
  customer_email           text not null,
  address_line             text not null,
  city                     text not null,
  postal_code              text not null,
  total_cents              int  not null,
  status                   text not null default 'processing'
                             check (status in ('processing','shipped','delivered','cancelled')),
  stripe_payment_intent_id text,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create index idx_orders_customer_id on orders (customer_id);
create index idx_orders_created_at  on orders (created_at desc);

create trigger trg_orders_updated_at
  before update on orders
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: order_items
-- ============================================================
create table order_items (
  id                    uuid primary key default gen_random_uuid(),
  order_id              uuid not null references orders(id) on delete cascade,
  product_id            uuid references products(id),
  product_name_snapshot text not null,
  unit_price_cents      int  not null,
  quantity              int  not null check (quantity > 0),
  created_at            timestamptz not null default now()
);

create index idx_order_items_order_id on order_items (order_id);

-- ============================================================
-- TABLE: payments (transaction ledger)
-- ============================================================
create table payments (
  id                       uuid primary key default gen_random_uuid(),
  reference_id             text not null,
  type                     text not null check (type in ('booking','order')),
  customer_name            text not null,
  amount_cents             int  not null,
  currency                 text not null default 'EUR',
  status                   text not null check (status in ('pending','success','refunded','failed')),
  provider                 text not null check (provider in ('stripe','cash','card_terminal')),
  stripe_payment_intent_id text,
  notes                    text,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create index idx_payments_reference_id on payments (reference_id);
create index idx_payments_created_at   on payments (created_at desc);

create trigger trg_payments_updated_at
  before update on payments
  for each row execute function set_updated_at();

-- ============================================================
-- TABLE: audit_logs
-- ============================================================
create table audit_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references profiles(id),
  actor_name  text not null,
  action      text not null,
  entity_type text,
  entity_id   text,
  details     jsonb,
  created_at  timestamptz not null default now()
);

create index idx_audit_logs_actor_id   on audit_logs (actor_id);
create index idx_audit_logs_action     on audit_logs (action);
create index idx_audit_logs_created_at on audit_logs (created_at desc);

-- ============================================================
-- FUNCTION: generate booking reference ARN-YYYY-NNNN
-- ============================================================
create or replace function generate_booking_reference()
returns text
language plpgsql
as $$
declare
  seq_val bigint;
  year_str text;
begin
  seq_val  := nextval('booking_seq');
  year_str := extract(year from now())::text;
  return 'ARN-' || year_str || '-' || lpad(seq_val::text, 4, '0');
end;
$$;

-- ============================================================
-- FUNCTION: generate order number ORD-YYYY-NNNN
-- ============================================================
create or replace function generate_order_number()
returns text
language plpgsql
as $$
declare
  seq_val bigint;
  year_str text;
begin
  seq_val  := nextval('order_seq');
  year_str := extract(year from now())::text;
  return 'ORD-' || year_str || '-' || lpad(seq_val::text, 4, '0');
end;
$$;

-- ============================================================
-- FUNCTION: create_booking_with_items (atomic transaction)
-- Called from Server Actions using service role key
-- ============================================================
create or replace function create_booking_with_items(
  p_customer_id          uuid,
  p_customer_device_id   uuid,
  p_customer_name        text,
  p_phone                text,
  p_email                text,
  p_model_id             uuid,
  p_model_name_snapshot  text,
  p_brand_name_snapshot  text,
  p_total_cents          int,
  p_currency             text,
  p_service_method       text,
  p_scheduled_at         timestamptz,
  p_source               text,
  p_created_by           uuid,
  p_items                jsonb  -- [{repair_type_id, repair_name_snapshot, price_cents}]
)
returns table (booking_id uuid, reference text)
language plpgsql
security definer
as $$
declare
  v_booking_id  uuid;
  v_reference   text;
  v_item        jsonb;
begin
  v_reference := generate_booking_reference();

  insert into bookings (
    reference, customer_id, customer_device_id, customer_name, phone, email,
    model_id, model_name_snapshot, brand_name_snapshot, total_cents, currency,
    service_method, scheduled_at, source, created_by
  ) values (
    v_reference, p_customer_id, p_customer_device_id, p_customer_name, p_phone, p_email,
    p_model_id, p_model_name_snapshot, p_brand_name_snapshot, p_total_cents, p_currency,
    p_service_method, p_scheduled_at, p_source, p_created_by
  )
  returning id into v_booking_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into booking_items (booking_id, repair_type_id, repair_name_snapshot, price_cents)
    values (
      v_booking_id,
      (v_item->>'repair_type_id')::uuid,
      v_item->>'repair_name_snapshot',
      (v_item->>'price_cents')::int
    );
  end loop;

  return query select v_booking_id, v_reference;
end;
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table profiles             enable row level security;
alter table device_types         enable row level security;
alter table brands               enable row level security;
alter table models               enable row level security;
alter table repair_types         enable row level security;
alter table model_repair_prices  enable row level security;
alter table customers            enable row level security;
alter table customer_devices     enable row level security;
alter table bookings             enable row level security;
alter table booking_items        enable row level security;
alter table products             enable row level security;
alter table orders               enable row level security;
alter table order_items          enable row level security;
alter table payments             enable row level security;
alter table audit_logs           enable row level security;

-- profiles: users see their own row; admins see all
create policy "profiles_self_read"  on profiles for select using (auth.uid() = id);
create policy "profiles_self_update" on profiles for update using (auth.uid() = id);
create policy "profiles_admin_all"  on profiles for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

-- catalog tables: public SELECT (for the customer-facing website); only admins write
create policy "device_types_public_select" on device_types for select using (true);
create policy "device_types_admin_write"   on device_types for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "brands_public_select" on brands for select using (true);
create policy "brands_admin_write"   on brands for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "models_public_select" on models for select using (true);
create policy "models_admin_write"   on models for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "repair_types_public_select" on repair_types for select using (true);
create policy "repair_types_admin_write"   on repair_types for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "model_repair_prices_public_select" on model_repair_prices for select using (true);
create policy "model_repair_prices_admin_write"   on model_repair_prices for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "products_public_select" on products for select using (status = 'active');
create policy "products_admin_all"     on products for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','staff')));

-- CRM tables: only authenticated staff/admin read; service role handles public guest writes
create policy "customers_staff_read" on customers for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.active = true));
create policy "customers_staff_write" on customers for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','staff') and p.active = true));

create policy "customer_devices_staff_read" on customer_devices for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.active = true));
create policy "customer_devices_staff_write" on customer_devices for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','staff') and p.active = true));

-- bookings: staff/admin read all; service role (bypasses RLS) handles guest inserts
create policy "bookings_staff_read" on bookings for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.active = true));
create policy "bookings_staff_write" on bookings for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','staff') and p.active = true));

create policy "booking_items_staff_read" on booking_items for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.active = true));
create policy "booking_items_staff_write" on booking_items for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','staff') and p.active = true));

-- orders: staff/admin read; service role handles guest checkout inserts
create policy "orders_staff_read" on orders for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.active = true));
create policy "orders_staff_write" on orders for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','staff') and p.active = true));

create policy "order_items_staff_read" on order_items for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.active = true));
create policy "order_items_staff_write" on order_items for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','staff') and p.active = true));

-- payments: staff/admin only
create policy "payments_staff_read" on payments for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.active = true));
create policy "payments_staff_write" on payments for all
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.role in ('admin','staff') and p.active = true));

-- audit_logs: read-only for all staff; writes happen via service role
create policy "audit_logs_staff_read" on audit_logs for select
  using (exists (select 1 from profiles p where p.id = auth.uid() and p.active = true));
