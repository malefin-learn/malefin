-- Taegliche Sicherung der Familiendaten, 14 Tage aufbewahrt (eingespielt am 01.01.2027)
create extension if not exists pg_cron;
create table if not exists public.families_sicherung (
  family_id uuid not null references public.families(id) on delete cascade,
  tag date not null default (now() at time zone 'Europe/Berlin')::date,
  state jsonb not null, state_version integer,
  gesichert_am timestamptz not null default now(), primary key (family_id, tag));
alter table public.families_sicherung enable row level security;
revoke all on public.families_sicherung from anon, authenticated;
grant all on public.families_sicherung to service_role;
-- Funktion public.familien_sichern() und Zeitplan 'malefin-tagessicherung' (15 2 * * *) siehe Supabase-Migration taegliche_sicherung
