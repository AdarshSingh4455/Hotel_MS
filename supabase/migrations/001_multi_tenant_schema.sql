-- ============================================================================
-- Multi-Tenant Hospitality SaaS (Hotels, Restaurants, Cafes & Dhabas)
-- PostgreSQL + Supabase Row-Level Security (RLS) Schema
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Helper for strict tenant isolation via JWT claim or session setting
-- ----------------------------------------------------------------------------
create or replace function public.current_tenant_id()
returns uuid
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('app.current_tenant_id', true), '')::uuid,
    nullif(auth.jwt() ->> 'tenant_id', '')::uuid
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
as $$
  select coalesce(
    (auth.jwt() ->> 'role') = 'super_admin',
    false
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Tenants (Businesses: Restaurant Only / Hotel Only / Both)
-- ----------------------------------------------------------------------------
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  business_type text not null check (business_type in ('restaurant', 'hotel', 'both')),
  enable_restaurant boolean not null default true,
  enable_hotel boolean not null default false,
  logo_url text,
  primary_color text not null default '#0f172a',
  accent_color text not null default '#f59e0b',
  upi_id text,
  upi_payee_name text,
  gst_enabled boolean not null default false,
  gst_percentage numeric(5, 2) not null default 5.00,
  gstin text,
  facilities_info jsonb not null default '{
    "wifi_name": "",
    "wifi_password": "",
    "pool_timings": "",
    "gym_timings": "",
    "checkout_time": "11:00 AM"
  }'::jsonb,
  subscription_plan text not null default 'starter' check (subscription_plan in ('starter', 'pro', 'enterprise')),
  subscription_expires_at timestamptz not null default (now() + interval '30 days'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. Staff Users (Staff ID + 4-digit PIN Login)
-- ----------------------------------------------------------------------------
create table if not exists public.staff_users (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  staff_code text not null,
  name text not null,
  role text not null check (role in ('owner', 'manager', 'kitchen', 'waiter', 'housekeeping')),
  pin_hash text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (tenant_id, staff_code)
);

-- ----------------------------------------------------------------------------
-- 4. Rooms (Hotel Module)
-- ----------------------------------------------------------------------------
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  room_number text not null,
  floor text not null default 'Ground',
  room_type text not null default 'Standard',
  rate_per_night numeric(10, 2) not null default 0,
  status text not null default 'available' check (status in ('available', 'occupied', 'cleaning', 'maintenance')),
  expected_free_at timestamptz,
  current_guest_name text,
  checked_in_at timestamptz,
  created_at timestamptz not null default now(),
  unique (tenant_id, room_number)
);

-- ----------------------------------------------------------------------------
-- 5. Dining Tables (Restaurant Module)
-- ----------------------------------------------------------------------------
create table if not exists public.dining_tables (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  table_number text not null,
  capacity integer not null default 4,
  status text not null default 'available' check (status in ('available', 'occupied')),
  created_at timestamptz not null default now(),
  unique (tenant_id, table_number)
);

-- ----------------------------------------------------------------------------
-- 6. Menu Categories & Items (Restaurant Module)
-- ----------------------------------------------------------------------------
create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  category_id uuid references public.menu_categories(id) on delete set null,
  name text not null,
  description text,
  price numeric(10, 2) not null check (price >= 0),
  is_veg boolean not null default true,
  image_url text,
  is_available boolean not null default true,
  prep_time_mins integer not null default 15,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. Orders & Order Items (Dining + Room Service)
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  order_number text not null,
  source_type text not null check (source_type in ('table', 'room')),
  table_id uuid references public.dining_tables(id) on delete set null,
  room_id uuid references public.rooms(id) on delete set null,
  source_label text not null,
  guest_note text,
  status text not null default 'pending' check (status in ('pending', 'preparing', 'ready', 'served', 'cancelled')),
  subtotal numeric(10, 2) not null default 0,
  gst_amount numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null default 0,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid')),
  payment_method text check (payment_method in ('cash', 'upi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  special_instructions text
);

-- ----------------------------------------------------------------------------
-- 8. Quick Service & Waiter Calls
-- ----------------------------------------------------------------------------
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  source_type text not null check (source_type in ('table', 'room')),
  source_label text not null,
  request_type text not null,
  notes text,
  status text not null default 'open' check (status in ('open', 'acknowledged', 'resolved')),
  assigned_to uuid references public.staff_users(id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ----------------------------------------------------------------------------
-- 9. Unified Folio Charges (Room Tariff + Extras for Unified Bill)
-- ----------------------------------------------------------------------------
create table if not exists public.folio_charges (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  room_id uuid references public.rooms(id) on delete cascade,
  description text not null,
  amount numeric(10, 2) not null check (amount >= 0),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid')),
  payment_method text check (payment_method in ('cash', 'upi')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. Indexes for Multi-Tenant Performance
-- ----------------------------------------------------------------------------
create index if not exists idx_staff_tenant on public.staff_users(tenant_id);
create index if not exists idx_rooms_tenant on public.rooms(tenant_id);
create index if not exists idx_tables_tenant on public.dining_tables(tenant_id);
create index if not exists idx_menu_categories_tenant on public.menu_categories(tenant_id);
create index if not exists idx_menu_items_tenant on public.menu_items(tenant_id);
create index if not exists idx_orders_tenant_status on public.orders(tenant_id, status, created_at desc);
create index if not exists idx_order_items_tenant on public.order_items(tenant_id, order_id);
create index if not exists idx_service_requests_tenant on public.service_requests(tenant_id, status, created_at desc);
create index if not exists idx_folio_charges_tenant on public.folio_charges(tenant_id, room_id);

-- ----------------------------------------------------------------------------
-- 11. Strict Row-Level Security (RLS)
-- ----------------------------------------------------------------------------
alter table public.tenants enable row level security;
alter table public.staff_users enable row level security;
alter table public.rooms enable row level security;
alter table public.dining_tables enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.service_requests enable row level security;
alter table public.folio_charges enable row level security;

-- Tenants: Super admin has full access; active tenants readable by slug for guest context
create policy "tenants_super_admin_all" on public.tenants
  for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "tenants_public_read_active" on public.tenants
  for select using (is_active = true and subscription_expires_at > now());

-- Macro-style strict tenant_id isolation policies for all child tables
create policy "tenant_isolation_staff" on public.staff_users
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

create policy "tenant_isolation_rooms" on public.rooms
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

create policy "tenant_isolation_tables" on public.dining_tables
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

create policy "tenant_isolation_categories" on public.menu_categories
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

create policy "tenant_isolation_items" on public.menu_items
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

create policy "tenant_isolation_orders" on public.orders
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

create policy "tenant_isolation_order_items" on public.order_items
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

create policy "tenant_isolation_service_requests" on public.service_requests
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

create policy "tenant_isolation_folio_charges" on public.folio_charges
  for all using (tenant_id = public.current_tenant_id() or public.is_super_admin())
  with check (tenant_id = public.current_tenant_id() or public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 12. Enable Supabase Realtime for live KDS, Waiter Alerts & Room Status
-- ----------------------------------------------------------------------------
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.service_requests;
alter publication supabase_realtime add table public.rooms;
