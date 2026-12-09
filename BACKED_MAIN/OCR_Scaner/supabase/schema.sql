-- Run this SQL in your Supabase project's SQL Editor (https://supabase.com/dashboard)
-- to create the medical_reports table used by the Spring Boot OCR Scanner.

create extension if not exists pgcrypto;

create table if not exists public.medical_reports (
    id uuid primary key default gen_random_uuid(),
    file_name text not null,
    content_type text,
    language text default 'en',
    report_type text,
    overall_status text,
    plain_language_summary text,
    analysis_json jsonb not null,
    created_at timestamptz not null default now()
);

create index if not exists idx_medical_reports_created_at
    on public.medical_reports (created_at desc);

alter table public.medical_reports enable row level security;

drop policy if exists "Allow public read medical_reports" on public.medical_reports;
create policy "Allow public read medical_reports"
    on public.medical_reports
    for select
    to anon, authenticated
    using (true);

drop policy if exists "Allow public insert medical_reports" on public.medical_reports;
create policy "Allow public insert medical_reports"
    on public.medical_reports
    for insert
    to anon, authenticated
    with check (true);
