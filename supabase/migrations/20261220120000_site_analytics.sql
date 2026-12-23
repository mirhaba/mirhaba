-- First-party site analytics (Admin → Analytics). Free: no outside service, the data stays in our database.
--
-- Privacy (GDPR):
-- - No IP address is ever stored. Visitors who did not accept analytics cookies get a "cookieless" id:
--   a hash of (today's random salt + IP + browser). The salt lives in `analytics_salts` and is deleted
--   after a day, so the id cannot be linked to a person or to the same visitor on another day.
-- - Visitors who accepted analytics cookies get a random id kept in their browser (so returning
--   visitors can be counted). `persistent` tells the two apart.
-- - Only the path is stored (no query string), and only the referrer's host name.
-- - Rows older than 13 months are deleted every night.
-- Written only by the server (service role); no API role can read or write these tables.

-- "if not exists" here and below: may have been run by hand in the online database already (see premium_waitlist).
-- The update has to pass there too (what exists already is neither changed nor deleted).
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path text not null check (char_length(path) between 1 and 300 and path like '/%'),
  locale text check (locale in ('tr', 'sq')),
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  session_id text not null check (char_length(session_id) between 8 and 64),
  persistent boolean not null default false,
  user_id uuid references auth.users (id) on delete set null,
  referrer_host text check (char_length(referrer_host) between 1 and 253),
  utm_source text check (char_length(utm_source) between 1 and 100),
  device text not null default 'desktop' check (device in ('desktop', 'mobile', 'tablet', 'other')),
  browser text check (char_length(browser) between 1 and 50),
  os text check (char_length(os) between 1 and 50),
  country text check (country ~ '^[A-Z]{2}$')
);

create index if not exists page_views_created_at_idx on public.page_views (created_at);

alter table public.page_views enable row level security;
revoke all on public.page_views from public, anon, authenticated;
grant all on public.page_views to service_role;

-- One random salt per UTC day for the cookieless ids. Old salts are deleted as soon as a new day starts.
create table if not exists public.analytics_salts (
  day date primary key,
  salt text not null
);

alter table public.analytics_salts enable row level security;
revoke all on public.analytics_salts from public, anon, authenticated;
grant all on public.analytics_salts to service_role;

-- Today's salt (created on first use), and removes the salts of earlier days.
create or replace function public.analytics_daily_salt()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'utc')::date;
  result text;
begin
  delete from public.analytics_salts where day < today;
  insert into public.analytics_salts (day, salt)
  values (today, replace(pg_catalog.gen_random_uuid()::text || pg_catalog.gen_random_uuid()::text, '-', ''))
  on conflict (day) do nothing;
  select salt into result from public.analytics_salts where day = today;
  return result;
end;
$$;

revoke execute on function public.analytics_daily_salt() from public, anon, authenticated;
grant execute on function public.analytics_daily_salt() to service_role;

-- Everything the admin page shows, computed in the database (one call, no matter how many rows).
-- Days are counted in the owner's time zone.
create or replace function public.analytics_summary(p_days integer default 30, p_tz text default 'Europe/Belgrade')
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with range as (
    select (date_trunc('day', now() at time zone p_tz) - make_interval(days => greatest(1, least(p_days, 400)) - 1)) at time zone p_tz as since
  ),
  v as (
    select pv.*, (pv.created_at at time zone p_tz)::date as day
    from public.page_views pv, range
    where pv.created_at >= range.since
  ),
  -- The first view of each session carries where the visit came from.
  sessions as (
    select distinct on (session_id) session_id, referrer_host, utm_source
    from v
    order by session_id, created_at
  )
  select jsonb_build_object(
    'since', (select since from range),
    'totals', (
      select jsonb_build_object(
        'views', count(*),
        'visitors', count(distinct visitor_id),
        'sessions', count(distinct session_id),
        'signed_in_users', count(distinct user_id),
        'signed_in_views', count(*) filter (where user_id is not null),
        'anonymous_visitors', count(distinct visitor_id) filter (where user_id is null),
        'persistent_visitors', count(distinct visitor_id) filter (where persistent)
      ) from v
    ),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', d.day, 'views', coalesce(x.views, 0), 'visitors', coalesce(x.visitors, 0), 'signed_in', coalesce(x.signed_in, 0)) order by d.day)
      from (
        select generate_series((select since from range) at time zone p_tz, (now() at time zone p_tz)::date, interval '1 day')::date as day
      ) d
      left join (
        select day, count(*) as views, count(distinct visitor_id) as visitors, count(distinct user_id) as signed_in
        from v group by day
      ) x on x.day = d.day
    ), '[]'::jsonb),
    'pages', coalesce((
      select jsonb_agg(t) from (
        select path as key, count(*) as views, count(distinct visitor_id) as visitors
        from v group by path order by views desc, path limit 25
      ) t
    ), '[]'::jsonb),
    'referrers', coalesce((
      select jsonb_agg(t) from (
        select coalesce(referrer_host, '(direct)') as key, count(*) as sessions
        from sessions group by 1 order by sessions desc, key limit 20
      ) t
    ), '[]'::jsonb),
    'campaigns', coalesce((
      select jsonb_agg(t) from (
        select utm_source as key, count(*) as sessions
        from sessions where utm_source is not null group by 1 order by sessions desc, key limit 10
      ) t
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(t) from (select device as key, count(distinct visitor_id) as visitors from v group by 1 order by visitors desc, key) t
    ), '[]'::jsonb),
    'browsers', coalesce((
      select jsonb_agg(t) from (select coalesce(browser, 'Unknown') as key, count(distinct visitor_id) as visitors from v group by 1 order by visitors desc, key limit 10) t
    ), '[]'::jsonb),
    'os', coalesce((
      select jsonb_agg(t) from (select coalesce(os, 'Unknown') as key, count(distinct visitor_id) as visitors from v group by 1 order by visitors desc, key limit 10) t
    ), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(t) from (select coalesce(country, '??') as key, count(distinct visitor_id) as visitors from v group by 1 order by visitors desc, key limit 20) t
    ), '[]'::jsonb),
    'locales', coalesce((
      select jsonb_agg(t) from (select coalesce(locale, '??') as key, count(distinct visitor_id) as visitors from v group by 1 order by visitors desc, key) t
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.analytics_summary(integer, text) from public, anon, authenticated;
grant execute on function public.analytics_summary(integer, text) to service_role;

-- Keep 13 months of page views (enough for a year-on-year look), then delete them.
create extension if not exists pg_cron with schema pg_catalog;

create or replace function public.purge_old_page_views()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed integer;
begin
  delete from public.page_views where created_at < now() - interval '13 months';
  get diagnostics removed = row_count;
  delete from public.analytics_salts where day < (now() at time zone 'utc')::date;
  return removed;
end;
$$;

revoke execute on function public.purge_old_page_views() from public, anon, authenticated;
grant execute on function public.purge_old_page_views() to service_role;

select cron.unschedule(jobid) from cron.job where jobname = 'purge-page-views';
select cron.schedule('purge-page-views', '37 3 * * *', 'select public.purge_old_page_views()');
