-- Scan Pay Go — Korak 0.2: osnovna šema i RLS
-- Pokreni ovaj fajl u celosti u Supabase dashboard-u: SQL Editor -> New query -> Run

-- ==========================================================================
-- staff — konobar/admin nalozi
-- ==========================================================================
create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users (id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('konobar', 'admin')),
  created_at timestamptz not null default now()
);

alter table staff enable row level security;

-- Nema auth-a do koraka 0.3 — bez pristupa za anon rolu.
-- Pravila za "authenticated" (konobar/admin vidi/menja svoj nalog) dodaju se u 0.3.

-- ==========================================================================
-- tables — stolovi
-- ==========================================================================
create table if not exists tables (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  status text not null default 'aktivan' check (status in ('aktivan', 'placeno')),
  needs_attention boolean not null default false,
  created_at timestamptz not null default now()
);

alter table tables enable row level security;

-- Gost mora da vidi svoj sto bez logina -> javno čitanje.
create policy "tables_public_read" on tables
  for select
  to anon, authenticated
  using (true);

-- Pisanje (kreiranje stolova, needs_attention, status) ide preko service_role
-- ili authenticated (konobar/admin) pravila koja se dodaju u 0.3 / 1.x.

-- ==========================================================================
-- menu_items — stavke menija
-- ==========================================================================
create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(10, 2) not null check (price >= 0),
  category text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table menu_items enable row level security;

-- Gost i konobar moraju da vide meni bez logina -> javno čitanje.
create policy "menu_items_public_read" on menu_items
  for select
  to anon, authenticated
  using (true);

-- ==========================================================================
-- bill_items — stavke na trenutnom računu stola
-- ==========================================================================
create table if not exists bill_items (
  id uuid primary key default gen_random_uuid(),
  table_id uuid not null references tables (id) on delete cascade,
  menu_item_id uuid not null references menu_items (id),
  quantity integer not null default 1 check (quantity > 0),
  price_at_time numeric(10, 2) not null check (price_at_time >= 0),
  created_at timestamptz not null default now()
);

alter table bill_items enable row level security;

-- Gost mora da vidi svoj račun bez logina -> javno čitanje.
create policy "bill_items_public_read" on bill_items
  for select
  to anon, authenticated
  using (true);

-- Konobar unosi stavke (korak 1.3) -> write pravilo za authenticated dodaje se u 0.3.

-- ==========================================================================
-- payments — transakcije
-- ==========================================================================
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  table_id uuid not null references tables (id) on delete cascade,
  amount numeric(10, 2) not null check (amount >= 0),
  tip_amount numeric(10, 2) not null default 0 check (tip_amount >= 0),
  status text not null default 'na_cekanju' check (status in ('na_cekanju', 'placeno', 'neuspesno')),
  provider_ref text,
  created_at timestamptz not null default now()
);

alter table payments enable row level security;

-- Osetljivi finansijski podaci — bez pristupa za anon rolu.
-- Upis radi isključivo webhook (korak 1.7) preko service_role ključa,
-- koji zaobilazi RLS i nikad se ne izlaže klijentu.
-- Čitanje za konobara/admina (1.10, 1.11) dodaje se kad auth (0.3) postoji.
