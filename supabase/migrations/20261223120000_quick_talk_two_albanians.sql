-- Quick Talk gets two Albanian texts, like the dictionary already has: standard Albanian
-- (dialect 'standard') and how it is said in Kosovo (dialect 'gheg', only where it is different).
-- Until now the Kosovar text sat in the 'standard' row. Everyone can choose which one they see.

-- ---------- 1. Saving a phrase: Kosovar text and its own recording ----------
-- "if exists" and "or replace": the online database may already have the new version (run by hand) or lack the old one.
-- Everything in this file can run twice: texts that are already split are left alone.
drop function if exists public.admin_save_phrase(text, text, text, text, jsonb, text[], text, int);

create or replace function public.admin_save_phrase(
  p_slug text,                 -- "qt-<id>"
  p_category_slug text,
  p_tr text,
  p_sq text,                   -- standard Albanian
  p_slots jsonb,               -- null or [{ "tr": "...", "sq": "...", "sqKosovo": "..." (optional) }]
  p_reply_slugs text[],        -- ["reply-yes", ...] in order
  p_audio text,                -- recording of p_sq: public path or null
  p_sort_order int,
  p_sq_kosovo text default null,     -- null or empty: said the same in Kosovo
  p_audio_kosovo text default null   -- recording of p_sq_kosovo
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  cid uuid;
  eid uuid;
  pid uuid;
  r text;
  i int := 0;
begin
  select id into cid from public.phrase_categories where slug = p_category_slug;
  if cid is null then raise exception 'unknown category %', p_category_slug using errcode = '22023'; end if;

  eid := public.admin_upsert_expression(p_slug, p_category_slug, p_tr, p_sq, p_sq_kosovo);
  update public.variants
  set audio_path = nullif(btrim(coalesce(case when dialect = 'gheg' then p_audio_kosovo else p_audio end, '')), '')
  where expression_id = eid and lang = 'sq' and dialect in ('standard', 'gheg');

  insert into public.phrases (slug, category_id, expression_id, has_slots, slots, sort_order)
  values (p_slug, cid, eid, p_slots is not null, p_slots, p_sort_order)
  on conflict (slug) do update set category_id = excluded.category_id, expression_id = excluded.expression_id,
    has_slots = excluded.has_slots, slots = excluded.slots, sort_order = excluded.sort_order
  returning id into pid;

  delete from public.reply_buttons where phrase_id = pid;
  foreach r in array coalesce(p_reply_slugs, '{}') loop
    insert into public.reply_buttons (phrase_id, expression_id, sort_order)
    select pid, e.id, i from public.expressions e where e.slug = r and e.category = 'reply'
    on conflict do nothing;
    i := i + 1;
  end loop;
end;
$$;

revoke execute on function public.admin_save_phrase(text, text, text, text, jsonb, text[], text, int, text, text) from public, anon, authenticated;
grant execute on function public.admin_save_phrase(text, text, text, text, jsonb, text[], text, int, text, text) to service_role;

-- ---------- 2. Split the existing texts ----------
-- A text (and its recording) moves to the Kosovar row, and a standard text takes its place:
--   a) starter phrases nobody has edited get the standard text below;
--   b) edited or added ones only get "jom, kom, osht', boj, bojmë" spelled the standard way (the reverse
--      of 20261221120000_quick_talk_kosovan_forms). The rest can be corrected in the admin.
-- What was there before is always kept word for word as the Kosovar text.
do $$
declare
  v record;
  w text[];
  standard_text text;
  pairs text[][] := array[
    ['Jom', 'Jam'], ['jom', 'jam'],
    ['Kom', 'Kam'], ['kom', 'kam'],
    ['Osht[''’]', 'Është'], ['osht[''’]', 'është'],
    ['Boj', 'Bëj'], ['boj', 'bëj'],
    ['Bojmë', 'Bëjmë'], ['bojmë', 'bëjmë']
  ];
begin
  for v in
    select x.id, x.expression_id, x.text, x.audio_path, s.standard
    from public.variants x
    join public.expressions e on e.id = x.expression_id
    left join (
      values
        ('qt-g2', 'Tung', 'Ç''kemi'),
        ('qt-g7', 'S''di mirë shqip.', 'Nuk di mirë shqip.'),
        ('qt-d1', 'Mirëdita, ju ka ardhë porosia.', 'Mirëdita, ju ka ardhur porosia.'),
        ('qt-d2', 'Jom te dera.', 'Jam te dera.'),
        ('qt-d3', 'Jom te hyrja {slot}.', 'Jam te hyrja {slot}.'),
        ('qt-d4', 'Për {slot} minuta jom aty.', 'Për {slot} minuta jam aty.'),
        ('qt-d8', 'A paguani me kartelë apo kesh?', 'A paguani me kartë apo me para në dorë?'),
        ('qt-d9', 'S''po e gjej adresën. A mundeni me ma dërgu lokacionin?', 'Nuk po e gjej adresën. A mund të ma dërgoni vendndodhjen?'),
        ('qt-h1', 'A mundem me e pa banesën?', 'A mund ta shoh banesën?'),
        ('qt-h2', 'Sa osht'' qiraja?', 'Sa është qiraja?'),
        ('qt-h3', 'Sa osht'' depozita?', 'Sa është depozita?'),
        ('qt-h4', 'Kur duhet me e pagu qiranë?', 'Kur duhet ta paguaj qiranë?'),
        ('qt-h5', 'A e bojmë me kontratë?', 'A e bëjmë me kontratë?'),
        ('qt-w1', 'Në sa fillojmë sot?', 'Në ç''orë fillojmë sot?'),
        ('qt-w2', 'Çka duhet me bë?', 'Çfarë duhet të bëj?'),
        ('qt-w3', 'S''e kuptova. A e thoni edhe një herë?', 'Nuk e kuptova. A mund ta thoni edhe një herë?'),
        ('qt-w4', 'A mundeni me fol pak ma ngadalë?', 'A mund të flisni pak më ngadalë?'),
        ('qt-w5', 'E kreva.', 'E mbarova.'),
        ('qt-w7', 'Sot s''po ndihem mirë, s''mundem me ardhë.', 'Sot nuk ndihem mirë, nuk mund të vij.'),
        ('qt-m1', 'Më duhet një doktor.', 'Më duhet një mjek.'),
        ('qt-m4', 'Kom temperaturë.', 'Kam temperaturë.'),
        ('qt-m5', 'Kom alergji ndaj barnave.', 'Kam alergji ndaj barnave.'),
        ('qt-m6', 'Qysh përdoret ky bar?', 'Si përdoret ky bar?'),
        ('qt-m7', 'A bon me e marrë pa recetë?', 'A mund ta marr pa recetë?'),
        ('qt-m8', 'Sa duhet me pagu?', 'Sa duhet të paguaj?'),
        ('qt-b1', 'Dua me hapë një llogari.', 'Dua të hap një llogari.'),
        ('qt-b2', 'Dua me dërgu para.', 'Dua të dërgoj para.'),
        ('qt-b3', 'S''po më punon kartela.', 'Nuk më punon karta.'),
        ('qt-b5', 'A flet kush këtu turqisht a anglisht?', 'A flet dikush këtu turqisht ose anglisht?'),
        ('qt-r1', 'Kom ardhë për lejen e qëndrimit.', 'Kam ardhur për lejen e qëndrimit.'),
        ('qt-r5', 'Ku duhet me nënshkru?', 'Ku duhet të nënshkruaj?'),
        ('qt-r6', 'A bon me ardhë me përkthyes?', 'A mund të vij me përkthyes?'),
        ('qt-s1', 'Dua me e regjistru fëmijën në shkollë.', 'Dua ta regjistroj fëmijën në shkollë.'),
        ('qt-s2', 'Në sa mbaron mësimi?', 'Në ç''orë mbaron mësimi?'),
        ('qt-s3', 'Sot fëmija s''po vjen në shkollë.', 'Sot fëmija nuk vjen në shkollë.'),
        ('qt-s4', 'Dua me fol me mësuesin.', 'Dua të flas me mësuesin.'),
        ('qt-p2', 'A bon me kartelë?', 'A mund të paguaj me kartë?'),
        ('qt-p4', 'A keni diçka ma lirë?', 'A keni diçka më të lirë?'),
        ('qt-t2', 'Sa bon?', 'Sa bën?'),
        ('qt-t6', 'Kah me shku?', 'Nga duhet të shkoj?'),
        ('qt-e4', 'Ka ndodhë një aksident.', 'Ka ndodhur një aksident.'),
        ('qt-e5', 'Kom humbë rrugën.', 'Kam humbur rrugën.'),
        ('qt-e6', 'Jom shtetas i Turqisë. Ju lutem, thirrni ambasadën turke.', 'Jam shtetas i Turqisë. Ju lutem, thirrni ambasadën turke.'),
        ('reply-dontUnderstand', 'S''po kuptoj', 'Nuk kuptoj'),
        ('reply-comeUp', 'Hajde lart', 'Eja lart'),
        ('reply-card', 'Me kartelë', 'Me kartë'),
        ('reply-cash', 'Kesh', 'Para në dorë')
    ) as s (slug, kosovar, standard) on s.slug = e.slug and s.kosovar = x.text
    where (e.slug like 'qt-%' or e.slug like 'reply-%') and x.lang = 'sq' and x.dialect = 'standard'
      and not exists (select 1 from public.variants g where g.expression_id = x.expression_id and g.lang = 'sq' and g.dialect = 'gheg')
  loop
    standard_text := v.standard;
    if standard_text is null then
      standard_text := v.text;
      foreach w slice 1 in array pairs loop
        standard_text := regexp_replace(standard_text, '(?<![[:alpha:]ëËçÇ])' || w[1] || '(?![[:alpha:]ëËçÇ])', w[2], 'g');
      end loop;
    end if;
    continue when standard_text = v.text;
    insert into public.variants (expression_id, lang, dialect, text, audio_path)
    values (v.expression_id, 'sq', 'gheg', v.text, v.audio_path);
    update public.variants set text = standard_text, audio_path = null where id = v.id;
  end loop;
end $$;

-- "Merhaba" already had the standard "Përshëndetje" (a recording of it stays there): it only gains a Kosovar form.
insert into public.variants (expression_id, lang, dialect, text)
select v.expression_id, 'sq', 'gheg', 'Tung'
from public.variants v join public.expressions e on e.id = v.expression_id
where e.slug = 'qt-g1' and v.lang = 'sq' and v.dialect = 'standard' and v.text = 'Përshëndetje'
on conflict (expression_id, lang, dialect) do nothing;
