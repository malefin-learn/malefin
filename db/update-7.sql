-- Gutscheine, nach denen automatisch ein Abo beginnt (Zahlungsdaten gleich am Anfang)
alter table promo_codes add column if not exists abo boolean not null default false;
