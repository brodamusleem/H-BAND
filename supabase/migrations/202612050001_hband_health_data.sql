create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  emergency_contact_name text,
  emergency_contact_phone text,
  emergency_contact_email text,
  updated_at timestamptz not null default now()
);

create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  metric text not null check (metric in ('glucose', 'heartRate', 'spo2', 'temperature')),
  value numeric not null,
  unit text not null,
  recorded_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists readings_user_recorded_at_idx on public.readings (user_id, recorded_at desc);

create table if not exists public.sos_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  contact_name text not null,
  contact_phone text not null,
  contact_email text,
  latitude double precision,
  longitude double precision,
  source text not null default 'fall-detection',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.readings enable row level security;
alter table public.sos_events enable row level security;

create policy "Users can read their own profile" on public.profiles for select using (auth.uid() = user_id);
create policy "Users can insert their own profile" on public.profiles for insert with check (auth.uid() = user_id);
create policy "Users can update their own profile" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can read their own readings" on public.readings for select using (auth.uid() = user_id);
create policy "Users can insert their own readings" on public.readings for insert with check (auth.uid() = user_id);
create policy "Users can read their own SOS events" on public.sos_events for select using (auth.uid() = user_id);
create policy "Users can insert their own SOS events" on public.sos_events for insert with check (auth.uid() = user_id);
