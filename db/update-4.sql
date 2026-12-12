-- Aktionscodes (z.B. WEIHNACHTEN2026): einmal im Supabase SQL Editor ausfuehren
create table if not exists promo_codes (
  code text primary key,
  label text,
  free_until date not null,
  max_kids int not null default 2,
  max_uses int not null default 10,
  used int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table promo_codes enable row level security;
revoke all on promo_codes from anon, authenticated;
grant all on promo_codes to service_role;
alter table families add column if not exists promo_code text;
alter table families add column if not exists free_until date;
alter table families add column if not exists max_kids int;
insert into promo_codes (code, label, free_until, max_kids, max_uses)
values ('WEIHNACHTEN2026', 'Weihnachtsaktion 2026', '2027-03-31', 2, 10)
on conflict (code) do nothing;
