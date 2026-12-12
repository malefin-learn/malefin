-- Einmal im Supabase SQL Editor ausfuehren: Konten fuer Eltern (E-Mail und Passwort)
alter table families add column if not exists owner_id uuid unique;
alter table families add column if not exists owner_email text;
alter table families add column if not exists consent_at timestamptz;
create table if not exists sessions (
  token_hash text primary key,
  family_id uuid not null references families on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
alter table sessions enable row level security;
revoke all on sessions from anon, authenticated;
grant all on sessions to service_role;
