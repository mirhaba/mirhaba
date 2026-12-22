-- Quick Talk speaks the way people talk in Kosovo: "jom", "kom", "osht'", "boj", "bojmë"
-- instead of the standard "jam", "kam", "është", "bëj", "bëjmë". Changes the Albanian text of
-- every Quick Talk phrase and reply button, starter or added in the admin dashboard.
-- Whole words only ("kamera", "bëjnë" stay as they are). Lessons and the dictionary are untouched.

do $$
declare
  w text[];
  pairs text[][] := array[
    ['Jam', 'Jom'], ['jam', 'jom'],
    ['Kam', 'Kom'], ['kam', 'kom'],
    ['Është', 'Osht'''], ['është', 'osht'''],
    ['Bëj', 'Boj'], ['bëj', 'boj'],
    ['Bëjmë', 'Bojmë'], ['bëjmë', 'bojmë']
  ];
begin
  foreach w slice 1 in array pairs loop
    update public.variants v
    set text = regexp_replace(v.text, '(?<![[:alpha:]ëËçÇ])' || w[1] || '(?![[:alpha:]ëËçÇ])', w[2], 'g'),
        updated_at = now()
    from public.expressions e
    where e.id = v.expression_id
      and (e.slug like 'qt-%' or e.slug like 'reply-%')
      and v.lang = 'sq'
      and v.text ~ ('(?<![[:alpha:]ëËçÇ])' || w[1] || '(?![[:alpha:]ëËçÇ])');
  end loop;
end $$;
