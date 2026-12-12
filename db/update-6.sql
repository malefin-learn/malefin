-- Unterkonten (zweites Elternteil) sperren koennen: einmal im Supabase SQL Editor ausfuehren
alter table family_members add column if not exists blocked boolean not null default false;
