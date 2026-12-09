-- CareTake Portal Supabase PostgreSQL Schema
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/qxvqmybwbvtjlmfgpatb/sql

-- 1. Medical Reports table (matches medical_reports schema)
create table if not exists public.medical_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  family_member_id uuid,
  file_name text not null,
  content_type text not null,
  report_type text not null,
  overall_status text not null default 'Normal',
  plain_language_summary text,
  analysis_json jsonb default '{}'::jsonb,
  doctor_name text,
  hospital_name text,
  file_url text,
  created_at timestamptz not null default now()
);

-- 2. Family Members table
create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  member_code text unique not null default ('CT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  full_name text not null,
  relationship text not null,
  age integer not null check (age >= 0 and age <= 130),
  gender text,
  date_of_birth date,
  blood_group text,
  phone text,
  avatar_url text,
  conditions text[] default '{}',
  allergies text[] default '{}',
  medications text[] default '{}',
  emergency_contact text,
  risk_level text not null default 'STABLE' check (risk_level in ('CRITICAL', 'HIGH', 'MODERATE', 'STABLE')),
  health_score integer check (health_score >= 0 and health_score <= 100),
  pinned boolean not null default false,
  is_self boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Health Records (Vitals history)
create table if not exists public.health_records (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid references public.family_members(id) on delete cascade,
  heart_rate integer,
  systolic_bp integer,
  diastolic_bp integer,
  spo2 integer,
  temperature numeric(4,1),
  respiratory_rate integer,
  health_score integer,
  recorded_at timestamptz not null default now()
);

-- 4. Symptoms table
create table if not exists public.symptoms (
  id uuid primary key default gen_random_uuid(),
  family_member_id uuid references public.family_members(id) on delete cascade,
  name text not null,
  severity text not null check (severity in ('Mild', 'Moderate', 'Severe', 'Critical')),
  duration text,
  description text,
  analysis_note text,
  recorded_at timestamptz not null default now()
);

-- 5. Emergency Contacts
create table if not exists public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  relationship text,
  phone text not null,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  severity text not null default 'INFO',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (with permissive demo policies for authenticated & anon preview)
alter table public.medical_reports enable row level security;
alter table public.family_members enable row level security;
alter table public.health_records enable row level security;
alter table public.symptoms enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.notifications enable row level security;

create policy "Allow read medical_reports" on public.medical_reports for select using (true);
create policy "Allow insert medical_reports" on public.medical_reports for insert with check (true);
create policy "Allow update medical_reports" on public.medical_reports for update using (true);

create policy "Allow read family_members" on public.family_members for select using (true);
create policy "Allow insert family_members" on public.family_members for insert with check (true);
create policy "Allow update family_members" on public.family_members for update using (true);
create policy "Allow delete family_members" on public.family_members for delete using (true);

create policy "Allow all health_records" on public.health_records for all using (true) with check (true);
create policy "Allow all symptoms" on public.symptoms for all using (true) with check (true);
create policy "Allow all emergency_contacts" on public.emergency_contacts for all using (true) with check (true);
create policy "Allow all notifications" on public.notifications for all using (true) with check (true);
