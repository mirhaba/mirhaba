-- Beta feedback: messages from /tr/feedback and /sq/feedback, and "Would you say it differently?"
-- under Quick Talk phrases and dictionary words. Read in Admin → Feedback.
--
-- Privacy: no name, account or IP address is stored with a message. The email is optional and only
-- there when the person typed it to get a reply. Written only by the server (service role) after a
-- rate limit; no API role can read or write it.

-- "if not exists": may have been run by hand in the online database already (see premium_waitlist). The update has
-- to pass there too (what exists already is neither changed nor deleted).
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'done')),
  -- Interface language the message was written in.
  lang text not null check (lang in ('tr', 'sq')),
  topic text not null check (topic in ('general', 'quickTalk', 'translate', 'learn', 'dictionary')),
  -- Languages the person says they speak. 'both' = Turkish and Albanian: their corrections matter most.
  speaks text check (speaks in ('tr', 'sq', 'both')),
  message text not null check (char_length(message) between 1 and 2000 and message ~ '\S'),
  -- A suggestion for one phrase or dictionary word: its id and the text the person saw.
  item text check (item ~ '^(phrase|word):[a-z0-9-]{1,80}$'),
  item_text text check (char_length(item_text) between 1 and 500),
  email text check (char_length(email) between 3 and 254 and email = lower(email)),
  constraint feedback_item_complete check ((item is null) = (item_text is null))
);
create index if not exists feedback_status_created_at_idx on public.feedback (status, created_at desc);

alter table public.feedback enable row level security;
revoke all on public.feedback from public, anon, authenticated;
grant all on public.feedback to service_role;
