-- "Tell me when Premium launches" (pricing page, while card payments are off).
-- One row per email address. Written only by the server (service role) after a rate limit;
-- no API role can read or write it. Delete the table's rows once the launch email went out.

create table public.premium_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 254 and email = lower(email)),
  lang text not null check (lang in ('tr', 'sq')),
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint premium_waitlist_email_key unique (email)
);

alter table public.premium_waitlist enable row level security;
revoke all on public.premium_waitlist from public, anon, authenticated;
grant all on public.premium_waitlist to service_role;
