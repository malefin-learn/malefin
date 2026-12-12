-- Zweites Elternteil einladen: einmal im Supabase SQL Editor ausfuehren
create table if not exists family_members (
  user_id uuid primary key,
  family_id uuid not null references families(id) on delete cascade,
  email text not null,
  name text,
  created_at timestamptz not null default now()
);
create table if not exists family_invites (
  token_hash text primary key,
  family_id uuid not null references families(id) on delete cascade,
  email text not null,
  name text,
  invited_by text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);
alter table family_members enable row level security;
alter table family_invites enable row level security;
revoke all on family_members, family_invites from anon, authenticated;
grant all on family_members, family_invites to service_role;
create index if not exists family_members_family_idx on family_members (family_id);
create index if not exists family_invites_family_idx on family_invites (family_id);
alter table sessions add column if not exists user_id uuid;
