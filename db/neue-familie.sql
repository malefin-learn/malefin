-- Name anpassen, ausfuehren, beide Codes SOFORT notieren (sie werden nicht gespeichert)
with c as (
  select 'e-' || substr(replace(gen_random_uuid()::text,'-',''),1,12) as eltern,
         'k-' || substr(replace(gen_random_uuid()::text,'-',''),1,12) as kinder
), i as (
  insert into families (name, parent_hash, child_hash)
  select 'Familie 1',
         encode(sha256(convert_to(eltern,'UTF8')),'hex'),
         encode(sha256(convert_to(kinder,'UTF8')),'hex')
  from c
)
select eltern as eltern_code, kinder as kinder_code from c;
