-- Admin dashboard / CMS: write helpers are server-only, public reads stay public, fixed
-- translations match loosely. Run with: npm run db:test
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(26);

create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000f1', 'cms@test.local');
insert into phrase_categories (slug, name_tr, name_sq, icon) values ('cms-test', 'Test', 'Test', 'hand');
insert into courses (slug, title_tr, title_sq) values ('cms-course', 'C', 'C');
insert into units (course_id, slug, title_tr, title_sq) select id, 'cms-unit', 'U', 'U' from courses where slug = 'cms-course';
insert into lessons (unit_id, slug, title_tr, title_sq) select id, 'cms-lesson', 'L', 'L' from units where slug = 'cms-unit';

-- ---------- Users can't call the admin helpers or read admin data ----------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f1');
select throws_ok($$ select admin_upsert_expression('x', 'reply', 'a', 'b') $$, '42501', null, 'users cannot upsert expressions');
select throws_ok($$ select admin_save_phrase('qt-x', 'cms-test', 'a', 'b', null, '{}', null, 0) $$, '42501', null, 'users cannot save phrases');
select throws_ok($$ select admin_save_lesson_items('cms-lesson', '[]') $$, '42501', null, 'users cannot save lesson items');
select throws_ok($$ select admin_overview() $$, '42501', null, 'users cannot read admin numbers');
select throws_ok($$ select * from admin_find_users('') $$, '42501', null, 'users cannot search accounts');
select throws_ok($$ select * from find_fixed_translation('tr-sq', 'kosovan', 'x') $$, '42501', null, 'users cannot query fixed translations directly');
select throws_ok($$ select * from fixed_translations $$, '42501', null, 'fixed translations are server-only');
select throws_ok($$ insert into ui_texts (locale, key, value) values ('tr', 'nav.quickTalk', 'x') $$, '42501', null, 'users cannot change UI text');
select lives_ok($$ select key, value from ui_texts $$, 'UI text overrides are publicly readable');
select lives_ok($$ select id, sq, tr from lesson_items $$, 'lesson items are publicly readable');
reset role;

-- ---------- Phrase helper: texts, slots, replies ----------
select admin_upsert_expression('reply-cms-yes', 'reply', 'Evet', 'Po');
select admin_save_phrase('qt-cms1', 'cms-test', 'Kat {slot}', 'Kati {slot}', '[{"tr":"1","sq":"1"}]', array['reply-cms-yes'], '/audio/x.mp3', 3);
select is(
  (select v.text from phrases p join variants v on v.expression_id = p.expression_id and v.lang = 'sq' where p.slug = 'qt-cms1'),
  'Kati {slot}', 'phrase saved with its Albanian text');
select is((select count(*)::int from reply_buttons rb join phrases p on p.id = rb.phrase_id where p.slug = 'qt-cms1'), 1, 'reply button attached');
select is(
  (select v.audio_path from phrases p join variants v on v.expression_id = p.expression_id and v.lang = 'sq' where p.slug = 'qt-cms1'),
  '/audio/x.mp3', 'audio path saved');

-- ---------- Standard and Kosovar Albanian, each with its own recording ----------
select admin_save_phrase('qt-cms2', 'cms-test', 'Kapıdayım', 'Jam te dera', null, '{}', '/audio/std.mp3', 0, 'Jom te dera', '/audio/ks.mp3');
select is(
  (select string_agg(v.dialect || '=' || v.text || '@' || v.audio_path, ', ' order by v.dialect) from phrases p
   join variants v on v.expression_id = p.expression_id and v.lang = 'sq' where p.slug = 'qt-cms2'),
  'standard=Jam te dera@/audio/std.mp3, prishtina=Jom te dera@/audio/ks.mp3', 'standard and Prishtina saved with their recordings');
select admin_save_phrase('qt-cms2', 'cms-test', 'Kapıdayım', 'Jam te dera', null, '{}', null, 0);
select is(
  (select string_agg(v.dialect::text, ',') from phrases p join variants v on v.expression_id = p.expression_id and v.lang = 'sq' where p.slug = 'qt-cms2'),
  'standard', 'an empty Kosovar text is removed');

-- Three kinds of Albanian, each text with its own recording.
select admin_save_phrase('qt-cms3', 'cms-test', 'Ne yapıyorsun?', 'Çfarë po bën?', null, '{}', '/audio/s.mp3', 1, 'Çka po bon?', null, 'Çka po ban?', '/audio/g.mp3');
select is(
  (select string_agg(v.dialect || '=' || v.text || '@' || coalesce(v.audio_path, '-'), ', ' order by v.dialect) from phrases p
   join variants v on v.expression_id = p.expression_id and v.lang = 'sq' where p.slug = 'qt-cms3'),
  'standard=Çfarë po bën?@/audio/s.mp3, gheg=Çka po ban?@/audio/g.mp3, prishtina=Çka po bon?@-', 'standard, Gheg and Prishtina are three texts');
select admin_save_phrase('qt-cms3', 'cms-test', 'Ne yapıyorsun?', 'Çfarë po bën?', null, '{}', null, 1, 'Çka po bon?');
select is(
  (select string_agg(v.dialect::text, ',' order by v.dialect) from phrases p join variants v on v.expression_id = p.expression_id and v.lang = 'sq' where p.slug = 'qt-cms3'),
  'standard,prishtina', 'an empty Gheg text is removed, the Prishtina one stays');
select lives_ok($$ insert into fixed_translations (direction, variant, source_text, translation) values ('tr-sq', 'gheg', 'Test cümlesi', 'Fjali prove') $$, 'fixed translations can be in Gheg');

-- Grammar pages of lessons.
select lives_ok($$ update lessons set guide_tr = '## Kural', guide_sq = '## Rregulla' where slug = 'cms-lesson' $$, 'a lesson can have a grammar page');
select throws_ok($$ update lessons set guide_tr = repeat('x', 6001) where slug = 'cms-lesson' $$, '23514', null, 'a grammar page has a length limit');

-- The starter phrases: standard, Gheg (where it is different) and Prishtina.
select is((select string_agg(v.text, ' / ' order by v.dialect) from expressions e join variants v on v.expression_id = e.id and v.lang = 'sq' where e.slug = 'qt-d2'),
  'Jam te dera. / Jom te dera.', 'starter phrase: no Gheg text, because it is the same as the standard one');
select is((select string_agg(v.text, ' / ' order by v.dialect) from expressions e join variants v on v.expression_id = e.id and v.lang = 'sq' where e.slug = 'reply-cash'),
  'Para në dorë / Me pare në dorë / Kesh', 'starter reply has all three forms');
select is(has_function_privilege('authenticated', 'admin_save_phrase(text, text, text, text, jsonb, text[], text, int, text, text, text, text)', 'execute'), false,
  'only the server can save phrases');

-- ---------- Lesson items: replace keeps ids and removes dropped words ----------
select admin_save_lesson_items('cms-lesson', '[{"id":"cms-a","sq":"a","tr":"a"},{"id":"cms-b","sq":"b","tr":"b"}]');
select admin_save_lesson_items('cms-lesson', '[{"id":"cms-b","sq":"bb","tr":"bb"}]');
select is((select string_agg(id || '=' || sq, ',') from lesson_items where lesson_id = (select id from lessons where slug = 'cms-lesson')),
  'cms-b=bb', 'items replaced: kept id updated, removed id gone');

-- ---------- Fixed translations: case, accents, spacing and final punctuation don't matter ----------
insert into fixed_translations (direction, variant, source_text, translation) values ('tr-sq', 'kosovan', 'Kapıdayım, iner misin?', 'Jam te dera');
select is((select translation from find_fixed_translation('tr-sq', 'kosovan', '  KAPIDAYIM,   iner misin ')), 'Jam te dera', 'loose match finds the fixed translation');
select is((select count(*)::int from find_fixed_translation('tr-sq', 'standard', 'Kapıdayım, iner misin?')), 0, 'a different Albanian style does not match');

select * from finish();
rollback;
