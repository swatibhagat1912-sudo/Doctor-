-- Bharti Dental Clinic & Implant Centre (Orofit)
-- Run this script once in your Supabase Dashboard -> SQL Editor -> New Query.

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  patient_name text not null check (char_length(trim(patient_name)) between 2 and 120),
  phone text not null check (char_length(regexp_replace(phone, '\D', '', 'g')) between 10 and 15),
  preferred_time text not null check (char_length(trim(preferred_time)) between 3 and 120),
  treatment text not null check (char_length(trim(treatment)) between 3 and 160),
  notes text not null default '' check (char_length(notes) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  source text not null default 'website' check (source in ('website', 'whatsapp', 'phone')),
  created_at timestamptz not null default now()
);

-- Indexes for fast admin panel sorting and filtering
create index if not exists appointments_created_at_idx
  on public.appointments (created_at desc);

create index if not exists appointments_status_idx
  on public.appointments (status);

-- Enforce strict Row Level Security so public visitors can only submit new bookings
-- and can NEVER read, edit, or delete other patients' personal health information.
alter table public.appointments enable row level security;

drop policy if exists "Allow public appointment inserts only" on public.appointments;

create policy "Allow public appointment inserts only"
  on public.appointments
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and source = 'website'
    and char_length(trim(patient_name)) between 2 and 120
    and char_length(regexp_replace(phone, '\D', '', 'g')) between 10 and 15
    and char_length(notes) <= 1000
  );

-- Explicit privileges: grant INSERT only to public anon role (no SELECT/UPDATE/DELETE)
revoke all on table public.appointments from anon;
grant insert on table public.appointments to anon;

-- Server-only admin credentials table (stores salted scrypt password hash for first-run claim).
-- Strictly locked down: zero access for anon or browser clients; server uses service_role only.
create table if not exists public.admin_credentials (
  id integer primary key check (id = 1),
  username text not null check (char_length(trim(username)) between 3 and 120),
  password_hash text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_credentials enable row level security;
revoke all on table public.admin_credentials from anon, authenticated;
