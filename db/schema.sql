-- Einmal komplett im Supabase SQL Editor ausfuehren
create table families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  parent_hash text not null unique,
  child_hash text not null unique
);
create table children (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families on delete cascade,
  nickname text not null,
  grade int not null check (grade between 1 and 6)
);
create table cards (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families on delete cascade,
  child_id uuid not null references children on delete cascade,
  subject text not null,
  title text not null,
  content jsonb not null,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
-- Nur der Server (secret key) darf zugreifen, der Browser nie direkt
alter table families enable row level security;
alter table children enable row level security;
alter table cards enable row level security;
revoke all on families, children, cards from anon, authenticated;
grant all on families, children, cards to service_role;
