-- Premium waitlist: only the server (service role) may read or write it.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(5);

insert into premium_waitlist (email, lang) values ('someone@test.local', 'tr');
select throws_ok($$ insert into premium_waitlist (email, lang) values ('someone@test.local', 'sq') $$, '23505', null, 'one row per email');
select throws_ok($$ insert into premium_waitlist (email, lang) values ('Upper@test.local', 'tr') $$, '23514', null, 'emails are stored lower-case');

set local role anon;
select throws_ok($$ select * from premium_waitlist $$, '42501', null, 'anon cannot read the waitlist');
select throws_ok($$ insert into premium_waitlist (email, lang) values ('x@test.local', 'tr') $$, '42501', null, 'anon cannot write the waitlist');

set local role authenticated;
select throws_ok($$ select * from premium_waitlist $$, '42501', null, 'signed-in users cannot read the waitlist');

select * from finish();
rollback;
