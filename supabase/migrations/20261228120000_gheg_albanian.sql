-- Three kinds of Albanian: standard, Gheg (the northern dialect) and Prishtina street speech.
-- Until now the Prishtina texts were stored as dialect 'gheg'. They move to 'prishtina', word for word and with
-- their recordings; 'gheg' is free for real Gheg texts.
-- Everything in this file can run twice.

-- ---------- 1. Prishtina texts get their own label ----------
-- Only while there is no 'prishtina' text yet: a second run must not move the new Gheg texts.
do $$
begin
  if not exists (select 1 from public.variants where lang = 'sq' and dialect = 'prishtina') then
    update public.variants set dialect = 'prishtina' where lang = 'sq' and dialect = 'gheg';
  end if;
end $$;

-- ---------- 2. Saving an expression: standard, Prishtina and Gheg ----------
drop function if exists public.admin_upsert_expression(text, text, text, text, text, public.dialect);

create or replace function public.admin_upsert_expression(
  p_slug text,
  p_category text,
  p_tr text,
  p_sq text,                                      -- standard Albanian
  p_sq_kosovo text default null,                  -- Prishtina; null or empty: said the same
  p_tr_dialect public.dialect default 'standard',
  p_sq_gheg text default null                     -- Gheg; null or empty: written the same
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  eid uuid;
  form record;
begin
  insert into public.expressions (slug, category) values (p_slug, p_category)
  on conflict (slug) do update set category = excluded.category
  returning id into eid;

  -- The Turkish text has exactly one row (its dialect may change between standard / turkish_slang).
  delete from public.variants where expression_id = eid and lang = 'tr' and dialect <> p_tr_dialect;
  insert into public.variants (expression_id, lang, dialect, text) values (eid, 'tr', p_tr_dialect, p_tr)
  on conflict (expression_id, lang, dialect) do update set text = excluded.text;

  insert into public.variants (expression_id, lang, dialect, text) values (eid, 'sq', 'standard', p_sq)
  on conflict (expression_id, lang, dialect) do update set text = excluded.text;

  for form in
    select * from (values ('prishtina'::public.dialect, p_sq_kosovo), ('gheg'::public.dialect, p_sq_gheg)) as f (dialect, text)
  loop
    if nullif(btrim(coalesce(form.text, '')), '') is null then
      delete from public.variants where expression_id = eid and lang = 'sq' and dialect = form.dialect;
    else
      insert into public.variants (expression_id, lang, dialect, text) values (eid, 'sq', form.dialect, form.text)
      on conflict (expression_id, lang, dialect) do update set text = excluded.text;
    end if;
  end loop;
  return eid;
end;
$$;

-- ---------- 3. Saving a phrase: each Albanian text with its own recording ----------
drop function if exists public.admin_save_phrase(text, text, text, text, jsonb, text[], text, int, text, text);

create or replace function public.admin_save_phrase(
  p_slug text,                 -- "qt-<id>"
  p_category_slug text,
  p_tr text,
  p_sq text,                   -- standard Albanian
  p_slots jsonb,               -- null or [{ "tr", "sq", "sqKosovo" (optional), "sqGheg" (optional) }]
  p_reply_slugs text[],        -- ["reply-yes", ...] in order
  p_audio text,                -- recording of p_sq: public path or null
  p_sort_order int,
  p_sq_kosovo text default null,     -- Prishtina; null or empty: said the same
  p_audio_kosovo text default null,
  p_sq_gheg text default null,       -- Gheg; null or empty: written the same
  p_audio_gheg text default null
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

  eid := public.admin_upsert_expression(p_slug, p_category_slug, p_tr, p_sq, p_sq_kosovo, 'standard', p_sq_gheg);
  update public.variants
  set audio_path = nullif(btrim(coalesce(case dialect when 'prishtina' then p_audio_kosovo when 'gheg' then p_audio_gheg else p_audio end, '')), '')
  where expression_id = eid and lang = 'sq' and dialect in ('standard', 'prishtina', 'gheg');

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

revoke execute on function public.admin_upsert_expression(text, text, text, text, text, public.dialect, text) from public, anon, authenticated;
grant execute on function public.admin_upsert_expression(text, text, text, text, text, public.dialect, text) to service_role;
revoke execute on function public.admin_save_phrase(text, text, text, text, jsonb, text[], text, int, text, text, text, text) from public, anon, authenticated;
grant execute on function public.admin_save_phrase(text, text, text, text, jsonb, text[], text, int, text, text, text, text) to service_role;

-- ---------- 4. Gheg as a translation style, more icons for lesson tracks ----------
alter table public.fixed_translations drop constraint if exists fixed_translations_variant_check;
alter table public.fixed_translations add constraint fixed_translations_variant_check check (variant in ('standard', 'gheg', 'kosovan'));
alter table public.corrections drop constraint if exists corrections_variant_check;
alter table public.corrections add constraint corrections_variant_check check (variant in ('standard', 'gheg', 'kosovan'));
alter table public.courses drop constraint if exists courses_icon_check;
alter table public.courses add constraint courses_icon_check
  check (icon in ('plane', 'map', 'message', 'book', 'briefcase', 'heart', 'mountain'));

-- ---------- 5. Grammar pages: what a lesson explains before its exercises ----------
-- Plain text with simple marks (## heading, | table |, - list, ! tip, > example, **bold**), read by src/lib/learn/guide.ts.
alter table public.lessons add column if not exists guide_tr text;
alter table public.lessons add column if not exists guide_sq text;
alter table public.lessons drop constraint if exists lessons_guide_length;
alter table public.lessons add constraint lessons_guide_length
  check (char_length(coalesce(guide_tr, '')) <= 6000 and char_length(coalesce(guide_sq, '')) <= 6000);
