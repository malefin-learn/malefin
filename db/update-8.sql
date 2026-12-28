-- Eingaenge von Kuendigungen und Widerrufen (Nachweis). Nur der Server darf zugreifen.
create table if not exists vertrag_eingaenge (id uuid primary key default gen_random_uuid(), art text not null check (art in ('kuendigung','widerruf')), name text not null, email text not null, angaben jsonb not null default '{}'::jsonb, family_id uuid, ergebnis jsonb, created_at timestamptz not null default now());
alter table vertrag_eingaenge enable row level security;
revoke all on vertrag_eingaenge from anon, authenticated;
grant all on vertrag_eingaenge to service_role;
