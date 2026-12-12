-- Einmal im Supabase SQL Editor ausfuehren: Sperren und Anmeldedatum fuer Konten
alter table families add column if not exists blocked boolean not null default false;
alter table families add column if not exists created_at timestamptz not null default now();

-- Dauerhafte Sperrliste (Blacklist) fuer E-Mail-Adressen
create table if not exists blocked_emails (
  email text primary key,
  note text,
  created_at timestamptz not null default now()
);
alter table blocked_emails enable row level security;
revoke all on blocked_emails from anon, authenticated;
grant all on blocked_emails to service_role;
