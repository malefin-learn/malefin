-- Vorrat an Lernkarten ohne Bezug zu Familie oder Kind (eingespielt am 02.01.2027)
create table if not exists public.lernkarten_vorrat (
  id uuid primary key default gen_random_uuid(),
  art text not null check (art in ('karte','bild','text')),
  fach text not null, klasse integer not null,
  vorlage text not null, thema text not null default '', thema_norm text not null default '',
  antwort text not null,
  genutzt integer not null default 0, gesperrt boolean not null default false,
  created_at timestamptz not null default now(), zuletzt timestamptz,
  unique (art, vorlage, thema_norm));
alter table public.lernkarten_vorrat enable row level security;
revoke all on public.lernkarten_vorrat from anon, authenticated;
grant all on public.lernkarten_vorrat to service_role;
-- Eine fehlerhafte Karte aus dem Vorrat nehmen: update public.lernkarten_vorrat set gesperrt = true where id = '...';
