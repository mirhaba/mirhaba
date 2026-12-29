-- Notifications: who gets what, own rows only, each phone once; and who is waiting for the promised Premium.
-- Run with: npm run db:test
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(56);

create function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;

-- f1: free, Turkish. f2: Premium, Albanian. f3: free, Albanian. f4: never confirmed the email address.
insert into auth.users (id, email, created_at, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000f1', 'free-tr@test.local', now() - interval '3 days', now(), '{"ui_lang":"tr"}'),
  ('00000000-0000-0000-0000-0000000000f2', 'premium-sq@test.local', now() - interval '3 days', now(), '{"ui_lang":"sq"}'),
  ('00000000-0000-0000-0000-0000000000f3', 'free-sq@test.local', now() - interval '2 days', now(), '{"ui_lang":"sq"}'),
  ('00000000-0000-0000-0000-0000000000f4', 'unconfirmed@test.local', now(), null, '{"ui_lang":"tr"}');
select activate_subscription('00000000-0000-0000-0000-0000000000f2', 'monthly');

create function pg_temp.people(n uuid) returns text[] language sql as $$
  select coalesce(array_agg(right(user_id::text, 2) order by user_id), '{}') from public.notification_recipients
  where notification_id = n and right(user_id::text, 2) in ('f1', 'f2', 'f3', 'f4', 'f5')
$$;

-- ---------- What can be stored ----------
select lives_ok($$ insert into notifications (id, title_tr) values ('00000000-0000-0000-0001-000000000001', 'Yarım') $$, 'a draft may be unfinished');
select throws_ok($$ update notifications set publish_at = now() where id = '00000000-0000-0000-0001-000000000001' $$, '23514', null, 'an unfinished one cannot go out');
select lives_ok($$ insert into notifications (lang, title_tr, body_tr, publish_at) values ('tr', 'a', 'b', now() + interval '1 year') $$, 'one language is enough when only that language gets it');
select throws_ok($$ insert into notifications (lang, title_tr, body_tr, publish_at) values ('sq', 'a', 'b', now()) $$, '23514', null, '…but it has to be the right one');
select throws_ok($$ insert into notifications (audience) values ('person') $$, '23514', null, 'a personal one needs a person');
select throws_ok($$ insert into notifications (audience, user_id) values ('all', '00000000-0000-0000-0000-0000000000f1') $$, '23514', null, 'a person only with a personal one');
select throws_ok($$ insert into notifications (link) values ('javascript:alert(1)') $$, '23514', null, 'no script links');
select throws_ok($$ insert into notifications (link) values ('//evil.example') $$, '23514', null, 'no links that only look internal');
select throws_ok($$ insert into notifications (link) values ('/\evil.example') $$, '23514', null, 'nor with a backslash');
select lives_ok($$ insert into notifications (link) values ('/learn'), ('/'), ('https://instagram.com/x') $$, 'pages and https addresses are fine');

-- ---------- Handing out ----------
insert into notifications (id, audience, lang, user_id, title_tr, body_tr, title_sq, body_sq, publish_at, push, for_newcomers) values
  ('00000000-0000-0000-0001-0000000000a1', 'all', null, null, 't', 'b', 't', 'b', now(), true, false),
  ('00000000-0000-0000-0001-0000000000a2', 'premium', null, null, 't', 'b', 't', 'b', now(), false, true),
  ('00000000-0000-0000-0001-0000000000a3', 'free', null, null, 't', 'b', 't', 'b', now(), false, false),
  ('00000000-0000-0000-0001-0000000000a4', 'all', 'sq', null, '', '', 't', 'b', now(), false, false),
  ('00000000-0000-0000-0001-0000000000a5', 'person', null, '00000000-0000-0000-0000-0000000000f3', 't', 'b', 't', 'b', now(), false, false),
  ('00000000-0000-0000-0001-0000000000a6', 'all', null, null, 't', 'b', 't', 'b', now() + interval '1 hour', false, false),
  ('00000000-0000-0000-0001-0000000000a7', 'all', null, null, 't', 'b', 't', 'b', null, false, false);

set local role service_role;
select is(deliver_notifications(), 5, 'everything that is due goes out');
select is(deliver_notifications(), 0, '…once');
reset role;
select is(pg_temp.people('00000000-0000-0000-0001-0000000000a1'), '{f1,f2,f3}'::text[], 'everyone with a confirmed address');
select is(pg_temp.people('00000000-0000-0000-0001-0000000000a2'), '{f2}'::text[], 'Premium only');
select is(pg_temp.people('00000000-0000-0000-0001-0000000000a3'), '{f1,f3}'::text[], 'without Premium only');
select is(pg_temp.people('00000000-0000-0000-0001-0000000000a4'), '{f2,f3}'::text[], 'one language only');
select is(pg_temp.people('00000000-0000-0000-0001-0000000000a5'), '{f3}'::text[], 'one person only');
select is(pg_temp.people('00000000-0000-0000-0001-0000000000a6'), '{}'::text[], 'a planned one waits');
select is(pg_temp.people('00000000-0000-0000-0001-0000000000a7'), '{}'::text[], 'a draft stays where it is');

-- ---------- What a person can do ----------
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f1');
select is((select unread from receive_notifications()), 2, 'unread: the one for everyone and the one without Premium');
select is((select count(*)::int from my_notifications()), 2, 'the list has the same two');
select lives_ok($$ select mark_notifications_read(array['00000000-0000-0000-0001-0000000000a1', '00000000-0000-0000-0001-0000000000a5']::uuid[]) $$, 'marks as read');
select is((select unread from receive_notifications()), 1, 'one unread left');
select lives_ok($$ select dismiss_notification('00000000-0000-0000-0001-0000000000a3') $$, 'takes one off the list');
select is((select unread from receive_notifications()), 0, 'nothing unread');
select is((select count(*)::int from my_notifications()), 1, 'only the other one is left');
select is((select jsonb_array_length(export_my_data() -> 'notifications')), 2, 'the export has both');
select throws_ok($$ select * from notifications $$, '42501', null, 'nobody reads the table itself');
select throws_ok($$ select * from notification_recipients $$, '42501', null, 'nor who got what');
select throws_ok($$ insert into notifications (title_tr) values ('x') $$, '42501', null, 'nobody writes one');
select throws_ok($$ select deliver_notifications() $$, '42501', null, 'handing out is for the server');
select throws_ok($$ select * from claim_notification_pushes() $$, '42501', null, 'the phone addresses are for the server');
select throws_ok($$ select * from admin_waiting_for_premium() $$, '42501', null, 'the waiting list is for the server');
select throws_ok($$ select waits_for_premium('00000000-0000-0000-0000-0000000000f3') $$, '42501', null, 'nobody asks about other people');
reset role;
select is((select read_at from notification_recipients where notification_id = '00000000-0000-0000-0001-0000000000a5'), null, 'someone else''s stays unread');
set local role anon;
select throws_ok($$ select * from receive_notifications() $$, '42501', null, 'signed out: nothing');
reset role;

-- ---------- Planned ones and newcomers ----------
update notifications set publish_at = now() where id = '00000000-0000-0000-0001-0000000000a6';
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f3');
select is((select unread from receive_notifications()), 5, 'a visit hands out a planned one whose time has come');
reset role;
insert into auth.users (id, email, email_confirmed_at) values ('00000000-0000-0000-0000-0000000000f5', 'new@test.local', now());
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f5');
select is((select unread from receive_notifications()), 0, 'a new account does not get the old news');
reset role;
select activate_subscription('00000000-0000-0000-0000-0000000000f5', 'monthly', null, 7);
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f5');
select is((select unread from receive_notifications()), 1, 'the one for newcomers arrives with Premium');
select is((select unread from receive_notifications()), 1, '…once');
reset role;

-- ---------- Phones ----------
insert into push_subscriptions (user_id, endpoint, p256dh, auth, news, enabled) values
  ('00000000-0000-0000-0000-0000000000f1', 'https://push.example/f1', 'k', 'a', true, false),   -- has read it already
  ('00000000-0000-0000-0000-0000000000f2', 'https://push.example/f2a', 'k', 'a', true, false),
  ('00000000-0000-0000-0000-0000000000f2', 'https://push.example/f2b', 'k', 'a', true, true),
  ('00000000-0000-0000-0000-0000000000f3', 'https://push.example/f3', 'k', 'a', false, true);   -- only wants the reminder
set local role service_role;
select is((select array_agg(endpoint order by endpoint) from claim_notification_pushes()),
  '{https://push.example/f2a,https://push.example/f2b}'::text[], 'phones that want news and whose owner has not read it');
select is((select count(*)::int from claim_notification_pushes()), 0, 'never twice');
select lives_ok($$ select mark_notification_pushes(jsonb_build_array(
    jsonb_build_object('notification_id', '00000000-0000-0000-0001-0000000000a1', 'user_id', '00000000-0000-0000-0000-0000000000f2')),
  (select array_agg(id) from push_subscriptions where endpoint = 'https://push.example/f2b')) $$, 'the sender reports back');
reset role;
select is((select count(*)::int from push_subscriptions where user_id = '00000000-0000-0000-0000-0000000000f2'), 1, 'a dead address is deleted');
select results_eq($$ select recipients >= 3, seen, on_phone from admin_notification_stats(array['00000000-0000-0000-0001-0000000000a1']::uuid[]) $$,
  $$ values (true, 1, 1) $$, 'the admin sees how many read it and got it on the phone');
set local role service_role;
select is((select count(*)::int from due_reminders() where endpoint in ('https://push.example/f1', 'https://push.example/f2a')), 0, 'news only: no daily reminder');
reset role;
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f3');
select lives_ok($$ update push_subscriptions set news = true $$, 'people switch the news on themselves');
reset role;

-- ---------- Waiting for the promised Premium ----------
create function pg_temp.waiting() returns text[] language sql as $$
  select coalesce(array_agg(right(id::text, 2) order by id), '{}') from admin_waiting_for_premium() where right(id::text, 2) in ('f1', 'f2', 'f3', 'f4', 'f5')
$$;
select is(pg_temp.waiting(), '{f1,f3}'::text[], 'confirmed accounts without Premium wait');
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f1');
select ok(my_premium_is_coming(), 'and are told so');
reset role;
update subscriptions set current_period_end = now() - interval '1 minute' where user_id = '00000000-0000-0000-0000-0000000000f5';
select ok('f5' = any (pg_temp.waiting()), 'a week from an invite is not the gift');
insert into audit_log (action, target) values ('admin.premium.grant', '00000000-0000-0000-0000-0000000000f5');
select ok(not 'f5' = any (pg_temp.waiting()), 'who had the gift does not wait again when it ends');

update auth.users set created_at = now() - interval '1 hour' where id = '00000000-0000-0000-0000-0000000000f3';
update site_settings set value = 'false' where key = 'early_premium';
update auth.users set created_at = now() + interval '1 minute' where id = '00000000-0000-0000-0000-0000000000f1';
select is(pg_temp.waiting(), '{f3}'::text[], 'promise switched off: who joined before keeps it, who joins after was never promised');

set local role anon;
select is((select value from site_settings where key = 'early_premium'), 'false'::jsonb, 'the switch can be read by the site');
select throws_ok($$ update site_settings set value = 'true' $$, '42501', null, '…but not changed');
reset role;

select throws_ok($$ insert into site_settings (key, value) values ('other', '1') $$, '23514', null, 'only known settings');
delete from auth.users where id = '00000000-0000-0000-0000-0000000000f2';
select is((select count(*)::int from notification_recipients where user_id = '00000000-0000-0000-0000-0000000000f2'), 0, 'deleting an account removes its rows');

select * from finish();
rollback;
