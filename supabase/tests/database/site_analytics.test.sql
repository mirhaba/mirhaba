-- Site analytics: only the server (service role) may read or write; the summary and the salt work.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(9);

delete from page_views; -- start from an empty table (rolled back at the end)

insert into page_views (path, locale, visitor_id, session_id, device) values
  ('/tr', 'tr', 'c-aaaaaaaaaaaa', 'c-aaaaaaaaaaaa', 'mobile'),
  ('/tr/learn', 'tr', 'c-aaaaaaaaaaaa', 'c-aaaaaaaaaaaa', 'mobile'),
  ('/sq', 'sq', 'bbbbbbbb-1111', 'ssssssss-1111', 'desktop');

select is((analytics_summary(7) -> 'totals' ->> 'views')::int, 3, 'summary counts page views');
select is((analytics_summary(7) -> 'totals' ->> 'visitors')::int, 2, 'summary counts distinct visitors');
select is(jsonb_array_length(analytics_summary(7) -> 'daily'), 7, 'one row per day, empty days included');
select throws_ok($$ insert into page_views (path, visitor_id, session_id) values ('no-slash', 'c-aaaaaaaaaaaa', 'c-aaaaaaaaaaaa') $$, '23514', null, 'paths must start with /');

select is(analytics_daily_salt(), analytics_daily_salt(), 'the salt is stable within a day');

set local role anon;
select throws_ok($$ select * from page_views $$, '42501', null, 'anon cannot read page views');
select throws_ok($$ insert into page_views (path, visitor_id, session_id) values ('/tr', 'c-aaaaaaaaaaaa', 'c-aaaaaaaaaaaa') $$, '42501', null, 'anon cannot write page views');
select throws_ok($$ select analytics_summary(7) $$, '42501', null, 'anon cannot read the summary');

set local role authenticated;
select throws_ok($$ select * from analytics_salts $$, '42501', null, 'signed-in users cannot read the salts');

select * from finish();
rollback;
