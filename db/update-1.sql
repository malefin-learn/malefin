-- Einmal im Supabase SQL Editor ausfuehren: Platz fuer den gemeinsamen Stand der Familie
alter table families add column if not exists state jsonb;
alter table families add column if not exists state_version int not null default 0;
