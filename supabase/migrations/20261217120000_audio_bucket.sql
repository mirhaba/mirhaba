-- Public bucket for native-speaker recordings made in Admin → Quick Talk → phrase → Record.
-- Anyone may read (the app plays them); only the server (service role) uploads, so no
-- storage.objects policies are added: without one, API roles cannot write here.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'audio',
  'audio',
  true,
  2097152, -- 2 MB: a phrase is a few seconds
  array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/wav', 'audio/x-m4a']
)
on conflict (id) do nothing;
