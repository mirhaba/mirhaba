-- Notifications (Admin → Notifications), news on the phone, and "your free Premium is on its way".
--   1. notifications: what the admin wrote. notification_recipients: who got it, who has read it.
--   2. push_subscriptions.news: this phone also wants the news, not only the daily reminder.
--   3. site_settings: one switch, "new accounts are promised free Premium".
--   4. Who is still waiting for that Premium.
--
-- Everything in this file can run twice.

-- ---------- 1. Notifications ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'news' check (kind in ('news', 'gift', 'fix', 'tip', 'warning')),
  title_tr text not null default '' check (char_length(title_tr) <= 80),
  title_sq text not null default '' check (char_length(title_sq) <= 80),
  body_tr text not null default '' check (char_length(body_tr) <= 600),
  body_sq text not null default '' check (char_length(body_sq) <= 600),
  -- A page of the site without its language ("/learn", "/argo/qysh"), or an https address.
  link text check (char_length(link) <= 500 and (link ~ '^/([^/\\]|$)' or link ~ '^https://')),
  -- Who gets it: everyone, only Premium, only without Premium, or one person.
  audience text not null default 'all' check (audience in ('all', 'premium', 'free', 'person')),
  user_id uuid references auth.users (id) on delete cascade,
  -- Only people who use the site in this language; null = both.
  lang text check (lang in ('tr', 'sq')),
  -- People who join (or get Premium) after it was sent receive it too, e.g. a welcome message.
  for_newcomers boolean not null default false,
  -- Also as a notification on the phone, for people who switched that on.
  push boolean not null default false,
  -- Written by the site itself ("your Premium is active"), not by the admin.
  automatic boolean not null default false,
  publish_at timestamptz,      -- null = draft
  delivered_at timestamptz,    -- when it was handed out; null = draft or scheduled
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notifications_person check ((audience = 'person') = (user_id is not null)),
  -- A draft may be unfinished. What goes out has a title and a text in every language it is for.
  constraint notifications_complete check (
    publish_at is null
    or (
      (coalesce(lang, '') = 'sq' or (title_tr ~ '\S' and body_tr ~ '\S'))
      and (coalesce(lang, '') = 'tr' or (title_sq ~ '\S' and body_sq ~ '\S'))
    )
  )
);
create index if not exists notifications_due_idx on public.notifications (publish_at) where delivered_at is null;
create index if not exists notifications_user_id_idx on public.notifications (user_id);
create index if not exists notifications_created_by_idx on public.notifications (created_by);

create or replace trigger notifications_updated_at before update on public.notifications
  for each row execute function public.set_updated_at();

create table if not exists public.notification_recipients (
  notification_id uuid not null references public.notifications (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  delivered_at timestamptz not null default now(),
  read_at timestamptz,
  dismissed_at timestamptz,
  -- The phone part is done (sent, or nothing to send). null = still to do.
  pushed_at timestamptz,
  -- How many of the person's devices accepted it.
  push_devices smallint not null default 0,
  primary key (notification_id, user_id)
);
create index if not exists notification_recipients_user_idx on public.notification_recipients (user_id, delivered_at desc);
create index if not exists notification_recipients_push_idx on public.notification_recipients (delivered_at) where pushed_at is null;

-- Nobody reads or writes these tables through the API: people use the functions below (own rows only), the admin
-- uses the service role.
alter table public.notifications enable row level security;
alter table public.notification_recipients enable row level security;
revoke all on public.notifications, public.notification_recipients from public, anon, authenticated;
grant all on public.notifications, public.notification_recipients to service_role;

-- ---------- 2. News on the phone ----------
-- Its own choice: somebody who only wanted the daily reminder doesn't get the news.
alter table public.push_subscriptions add column if not exists news boolean not null default false;
grant insert (news), update (news) on public.push_subscriptions to authenticated;

-- ---------- Handing out ----------
-- Is this person in the group a notification is for?
create or replace function public.notification_is_for(n public.notifications, uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when n.audience = 'person' then n.user_id = uid
    else exists (
      select 1 from public.profiles p
      join auth.users u on u.id = p.id
      where p.id = uid
        and u.email_confirmed_at is not null
        and (n.lang is null or p.ui_lang::text = n.lang)
    ) and (
      n.audience = 'all'
      or (n.audience = 'premium') = exists (
        select 1 from public.subscriptions s
        where s.user_id = uid and s.status = 'active' and s.current_period_end > now()
      )
    )
  end
$$;
revoke execute on function public.notification_is_for(public.notifications, uuid) from public, anon, authenticated;

-- Hands out everything whose time has come. The list of people is fixed at that moment. Any number of calls at the
-- same time are fine: each notification is handed out once.
create or replace function public.deliver_notifications()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  n public.notifications;
  handed_out int := 0;
begin
  for n in
    select * from public.notifications
    where delivered_at is null and publish_at <= now()
    order by publish_at
    for update skip locked
  loop
    insert into public.notification_recipients (notification_id, user_id, pushed_at)
    select n.id, p.id, case when n.push then null else now() end
    from public.profiles p
    where public.notification_is_for(n, p.id)
    on conflict do nothing;
    update public.notifications set delivered_at = now() where id = n.id;
    handed_out := handed_out + 1;
  end loop;
  return handed_out;
end $$;
revoke execute on function public.deliver_notifications() from public, anon, authenticated;
grant execute on function public.deliver_notifications() to service_role;

-- The site asks this for a signed-in person: hands out what is due (so a planned notification arrives without any
-- timer), adds what newcomers get, and answers how many are unread and whether phones are waiting for one.
create or replace function public.receive_notifications()
returns table (unread int, push_waiting boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if exists (select 1 from public.notifications where delivered_at is null and publish_at <= now()) then
    perform public.deliver_notifications();
  end if;

  -- Not on the phone: they are using the site right now.
  insert into public.notification_recipients (notification_id, user_id, pushed_at)
  select n.id, uid, now()
  from public.notifications n
  where n.for_newcomers and n.delivered_at is not null and n.audience <> 'person'
    and not exists (select 1 from public.notification_recipients r where r.notification_id = n.id and r.user_id = uid)
    and public.notification_is_for(n, uid)
  on conflict do nothing;

  return query select
    (select count(*)::int from public.notification_recipients r
      where r.user_id = uid and r.read_at is null and r.dismissed_at is null),
    exists (select 1 from public.notification_recipients r where r.pushed_at is null);
end $$;
revoke execute on function public.receive_notifications() from public, anon;
grant execute on function public.receive_notifications() to authenticated;

-- A person's own list, newest first. `p_all`: the removed ones too (data export).
create or replace function public.my_notifications(p_limit int default 50, p_all boolean default false)
returns table (
  id uuid, kind text, title_tr text, title_sq text, body_tr text, body_sq text, link text,
  delivered_at timestamptz, read_at timestamptz, dismissed_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select n.id, n.kind, n.title_tr, n.title_sq, n.body_tr, n.body_sq, n.link, r.delivered_at, r.read_at, r.dismissed_at
  from public.notification_recipients r
  join public.notifications n on n.id = r.notification_id
  where r.user_id = auth.uid() and (p_all or r.dismissed_at is null)
  order by r.delivered_at desc, n.id
  limit greatest(1, least(p_limit, 1000))
$$;
revoke execute on function public.my_notifications(int, boolean) from public, anon;
grant execute on function public.my_notifications(int, boolean) to authenticated;

create or replace function public.mark_notifications_read(p_ids uuid[])
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notification_recipients
  set read_at = now()
  where user_id = auth.uid() and notification_id = any (p_ids) and read_at is null
$$;
revoke execute on function public.mark_notifications_read(uuid[]) from public, anon;
grant execute on function public.mark_notifications_read(uuid[]) to authenticated;

-- Takes one off the person's own list.
create or replace function public.dismiss_notification(p_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notification_recipients
  set dismissed_at = now(), read_at = coalesce(read_at, now())
  where user_id = auth.uid() and notification_id = p_id and dismissed_at is null
$$;
revoke execute on function public.dismiss_notification(uuid) from public, anon;
grant execute on function public.dismiss_notification(uuid) to authenticated;

-- ---------- Sending to phones ----------
-- The next devices to send to. Whoever is returned counts as done, so two senders never send the same one twice.
-- Call it until it returns nothing. Too late for the phone (older than a day) or already read: nothing is sent.
create or replace function public.claim_notification_pushes(p_limit int default 200)
returns table (
  notification_id uuid, user_id uuid, subscription_id uuid, endpoint text, p256dh text, auth text, ui_lang text,
  title_tr text, title_sq text, body_tr text, body_sq text
)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  update public.notification_recipients r
  set pushed_at = now()
  where r.pushed_at is null
    and (
      r.read_at is not null
      or r.delivered_at < now() - interval '1 day'
      or not exists (select 1 from public.push_subscriptions s where s.user_id = r.user_id and s.news)
    );

  return query
  with next as (
    select r.notification_id, r.user_id
    from public.notification_recipients r
    where r.pushed_at is null
    order by r.delivered_at
    limit greatest(1, least(p_limit, 1000))
    for update skip locked
  ), claimed as (
    update public.notification_recipients r
    set pushed_at = now()
    from next
    where r.notification_id = next.notification_id and r.user_id = next.user_id
    returning r.notification_id, r.user_id
  )
  select c.notification_id, c.user_id, s.id, s.endpoint, s.p256dh, s.auth, p.ui_lang::text,
    n.title_tr, n.title_sq, n.body_tr, n.body_sq
  from claimed c
  join public.notifications n on n.id = c.notification_id
  join public.profiles p on p.id = c.user_id
  join public.push_subscriptions s on s.user_id = c.user_id and s.news;
end $$;
revoke execute on function public.claim_notification_pushes(int) from public, anon, authenticated;
grant execute on function public.claim_notification_pushes(int) to service_role;

-- After sending: one entry per device that accepted it; devices that no longer exist are deleted.
create or replace function public.mark_notification_pushes(sent jsonb, gone uuid[] default '{}')
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notification_recipients r
  set push_devices = r.push_devices + x.devices
  from (
    select s.notification_id, s.user_id, count(*)::smallint as devices
    from jsonb_to_recordset(coalesce(sent, '[]'::jsonb)) as s (notification_id uuid, user_id uuid)
    group by 1, 2
  ) x
  where r.notification_id = x.notification_id and r.user_id = x.user_id;
  delete from public.push_subscriptions s where s.id = any (coalesce(gone, '{}'));
$$;
revoke execute on function public.mark_notification_pushes(jsonb, uuid[]) from public, anon, authenticated;
grant execute on function public.mark_notification_pushes(jsonb, uuid[]) to service_role;

-- ---------- For the admin ----------
-- How many people got each notification, read it, and got it on the phone.
create or replace function public.admin_notification_stats(p_ids uuid[])
returns table (notification_id uuid, recipients int, seen int, on_phone int)
language sql
stable
security definer
set search_path = ''
as $$
  select r.notification_id, count(*)::int, count(r.read_at)::int, (count(*) filter (where r.push_devices > 0))::int
  from public.notification_recipients r
  where r.notification_id = any (p_ids)
  group by 1
$$;
revoke execute on function public.admin_notification_stats(uuid[]) from public, anon, authenticated;
grant execute on function public.admin_notification_stats(uuid[]) to service_role;

-- How many people each choice in the form would reach right now, and how many of them on the phone.
create or replace function public.admin_notification_reach()
returns table (audience text, lang text, people int, phones int)
language sql
stable
security definer
set search_path = ''
as $$
  select case when x.premium then 'premium' else 'free' end, x.lang, count(*)::int, (count(*) filter (where x.phone))::int
  from (
    select p.ui_lang::text as lang,
      exists (select 1 from public.subscriptions s where s.user_id = p.id and s.status = 'active' and s.current_period_end > now()) as premium,
      exists (select 1 from public.push_subscriptions d where d.user_id = p.id and d.news) as phone
    from public.profiles p
    join auth.users u on u.id = p.id
    where u.email_confirmed_at is not null
  ) x
  group by 1, 2
$$;
revoke execute on function public.admin_notification_reach() from public, anon, authenticated;
grant execute on function public.admin_notification_reach() to service_role;

-- ---------- 3. Site settings ----------
create table if not exists public.site_settings (
  key text primary key check (key in ('early_premium')),
  value jsonb not null,
  updated_at timestamptz not null default now()
);
comment on table public.site_settings is 'early_premium (true/false): new accounts are told that they get Premium as a gift. Changed in Admin → Users & Premium.';

create or replace trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;
drop policy if exists "site_settings: public read" on public.site_settings;
create policy "site_settings: public read" on public.site_settings for select to anon, authenticated using (true);
revoke all on public.site_settings from public, anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant all on public.site_settings to service_role;

insert into public.site_settings (key, value) values ('early_premium', 'true') on conflict (key) do nothing;

-- ---------- 4. Waiting for the promised Premium ----------
-- Confirmed accounts without Premium that never got it from the admin and never paid. (A week from an invite is not the
-- gift.) Switching the promise off is about new accounts: whoever joined before keeps it.
create or replace function public.waits_for_premium(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.users u
    left join public.site_settings t on t.key = 'early_premium'
    where u.id = uid
      and u.email_confirmed_at is not null
      and (coalesce(t.value, 'true'::jsonb) = 'true'::jsonb or u.created_at < t.updated_at)
      and not exists (select 1 from public.subscriptions s where s.user_id = uid and s.status = 'active' and s.current_period_end > now())
      and not exists (select 1 from public.audit_log a where a.action = 'admin.premium.grant' and a.target = uid::text)
      and not exists (select 1 from public.payments y where y.user_id = uid and y.status in ('succeeded', 'refunded'))
  )
$$;
revoke execute on function public.waits_for_premium(uuid) from public, anon, authenticated;

create index if not exists audit_log_premium_grants_idx on public.audit_log (target) where action = 'admin.premium.grant';

create or replace function public.my_premium_is_coming()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$ select public.waits_for_premium(auth.uid()) $$;
revoke execute on function public.my_premium_is_coming() from public, anon;
grant execute on function public.my_premium_is_coming() to authenticated;

-- Admin → Users → Waiting for Premium: longest waiting first.
create or replace function public.admin_waiting_for_premium()
returns table (id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.email::text, u.created_at, u.last_sign_in_at
  from auth.users u
  where public.waits_for_premium(u.id)
  order by u.created_at
$$;
revoke execute on function public.admin_waiting_for_premium() from public, anon, authenticated;
grant execute on function public.admin_waiting_for_premium() to service_role;

-- ---------- GDPR export: the notifications too ----------
create or replace function public.export_my_data()
returns jsonb
language sql
stable
security invoker   -- runs with the caller's RLS, so it can only ever see their own rows
set search_path = ''
as $$
  select jsonb_build_object(
    'exported_at', now(),
    'profile', (select to_jsonb(p) from public.profiles p where p.id = auth.uid()),
    'favorites', coalesce((select jsonb_agg(jsonb_build_object(
        'phrase', ph.slug, 'position', f.position, 'pinned_at', f.updated_at) order by f.position)
      from public.favorites f join public.phrases ph on ph.id = f.phrase_id where not f.deleted and f.user_id = auth.uid()), '[]'::jsonb),
    'favorites_removed', coalesce((select jsonb_agg(jsonb_build_object(
        'phrase', ph.slug, 'removed_at', f.updated_at) order by f.updated_at)
      from public.favorites f join public.phrases ph on ph.id = f.phrase_id where f.deleted and f.user_id = auth.uid()), '[]'::jsonb),
    'progress', coalesce((select jsonb_agg(jsonb_build_object(
        'lesson', l.slug, 'course', u.course, 'best_score', u.score, 'attempts', u.attempts, 'completed_at', u.completed_at))
      from public.user_progress u left join public.lessons l on l.id = u.lesson_id where u.user_id = auth.uid()), '[]'::jsonb),
    'word_stats', coalesce((select jsonb_agg(to_jsonb(s) - 'user_id') from public.user_item_stats s where s.user_id = auth.uid()), '[]'::jsonb),
    'streak', (select to_jsonb(x) - 'user_id' from public.user_learning x where x.user_id = auth.uid()),
    'own_phrases', coalesce((select jsonb_agg(jsonb_build_object(
        'tr', c.tr, 'sq', c.sq, 'deleted', c.deleted, 'updated_at', c.updated_at) order by c.updated_at)
      from public.custom_phrases c where c.user_id = auth.uid()), '[]'::jsonb),
    'reminders', coalesce((select jsonb_agg(jsonb_build_object(
        'remind_at', s.remind_at, 'time_zone', s.time_zone, 'enabled', s.enabled, 'news', s.news, 'created_at', s.created_at))
      from public.push_subscriptions s where s.user_id = auth.uid()), '[]'::jsonb),
    'notifications', coalesce((select jsonb_agg(to_jsonb(n) - 'id' order by n.delivered_at)
      from public.my_notifications(1000, true) n), '[]'::jsonb),
    'referral_code', (select c.code from public.referral_codes c where c.user_id = auth.uid()),
    'invited_by_someone', exists (select 1 from public.referrals r where r.referred_id = auth.uid()),
    'friends_invited', (select count(*) from public.referrals r where r.referrer_id = auth.uid()),
    'corrections', coalesce((select jsonb_agg(to_jsonb(c)) from public.corrections c where c.user_id = auth.uid()), '[]'::jsonb),
    'consents', coalesce((select jsonb_agg(to_jsonb(c)) from public.consents c where c.user_id = auth.uid()), '[]'::jsonb),
    'subscriptions', coalesce((select jsonb_agg(jsonb_build_object(
        'id', s.id, 'plan_id', s.plan_id, 'status', s.status, 'current_period_end', s.current_period_end,
        'cancel_at_period_end', s.cancel_at_period_end, 'created_at', s.created_at, 'updated_at', s.updated_at))
      from public.subscriptions s where s.user_id = auth.uid()), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object(
        'id', p.id, 'plan_id', p.plan_id, 'amount', p.amount, 'currency', p.currency,
        'status', p.status, 'created_at', p.created_at)) from public.payments p), '[]'::jsonb),  -- RLS: own rows (user_id isn't readable)
    'usage', coalesce((select jsonb_agg(to_jsonb(u) - 'user_id') from public.usage_counters u where u.user_id = auth.uid()), '[]'::jsonb)
  )
$$;
revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
