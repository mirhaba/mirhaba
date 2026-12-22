-- Beta feedback: only the server (service role) may read or write it, and only complete rows get in.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(14);

set local role service_role;
select lives_ok(
  $$ insert into feedback (lang, topic, speaks, message, email) values ('tr', 'general', 'both', 'Merhaba', 'someone@test.local') $$,
  'the server can save a message');
select lives_ok(
  $$ insert into feedback (lang, topic, message, item, item_text) values ('sq', 'dictionary', 'qysh', 'word:qysh', 'qysh = nasıl') $$,
  'the server can save a suggestion for one word');
reset role;
select is((select count(*)::int from feedback where status = 'new'), 2, 'messages arrive as new');

select throws_ok($$ insert into feedback (lang, topic, message) values ('tr', 'pricing', 'x') $$, '23514', null, 'unknown topics are refused');
select throws_ok($$ insert into feedback (lang, topic, speaks, message) values ('tr', 'general', 'en', 'x') $$, '23514', null, 'unknown languages are refused');
select throws_ok($$ insert into feedback (lang, topic, message) values ('tr', 'general', E' \n ') $$, '23514', null, 'blank messages are refused');
select throws_ok($$ insert into feedback (lang, topic, message) values ('tr', 'general', repeat('a', 2001)) $$, '23514', null, 'messages stop at 2,000 characters');
select throws_ok($$ insert into feedback (lang, topic, message, item, item_text) values ('tr', 'quickTalk', 'x', 'phrase:<b>', 'x') $$, '23514', null, 'item ids are checked');
select throws_ok($$ insert into feedback (lang, topic, message, item) values ('tr', 'quickTalk', 'x', 'phrase:d1') $$, '23514', null, 'an item needs the text the person saw');
select throws_ok($$ insert into feedback (lang, topic, message, email) values ('tr', 'general', 'x', 'Upper@test.local') $$, '23514', null, 'emails are stored lower-case');

set local role anon;
select throws_ok($$ select * from feedback $$, '42501', null, 'anon cannot read feedback');
select throws_ok($$ insert into feedback (lang, topic, message) values ('tr', 'general', 'x') $$, '42501', null, 'anon cannot write feedback directly');

set local role authenticated;
select throws_ok($$ select * from feedback $$, '42501', null, 'signed-in users cannot read feedback');
select throws_ok($$ update feedback set status = 'done' $$, '42501', null, 'signed-in users cannot change feedback');

select * from finish();
rollback;
