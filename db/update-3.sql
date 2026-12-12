-- Einmal im Supabase SQL Editor ausfuehren: Sperren und Anmeldedatum fuer Konten
alter table families add column if not exists blocked boolean not null default false;
alter table families add column if not exists created_at timestamptz not null default now();
