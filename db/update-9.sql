-- Von Hand gepruefte Kuendigungen und Widerrufe abhaken
alter table public.vertrag_eingaenge add column if not exists erledigt_am timestamptz, add column if not exists erledigt_art text;
