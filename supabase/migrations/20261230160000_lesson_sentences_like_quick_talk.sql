-- Albanian lesson sentences in the owner's wording (a native speaker), the same as in Quick Talk where it has them.
-- Can run twice: afterwards nothing matches. The ids stay, so learners keep their progress.
update public.lesson_items i
set sq = c.new_sq
from (values
  ('prishtina-verbs', 'E kom hup telefonin.', 'M''ka hup telefoni.'),
  ('prishtina-cafe', 'Le kusurin.', 'Maje kusurin.'),
  ('prishtina-cafe', 'Shihna ma von.', 'Shihëm ma vonë'),
  ('prishtina-money', 'Sa borxh t''kom?', 'Sa t''kom borgj?'),
  ('prishtina-money', 'Osht'' belesh.', 'Osht'' falas.'),
  ('prishtina-wishes', 'T''lumshin dort!', 'T''lumshin durt''!'),
  ('dialogue-cafe', 'një makiato e madhe', 'një makiato të madhe'),
  ('dialogue-taxi', 'Ku shkojmë?', 'Ku po shkojmë?'),
  ('dialogue-dinner', 'Sa mirë vjen era!', 'Sa e mirë po vjen era!'),
  ('dialogue-landlord', 'muaji tjetër', 'muajin tjetër')
) as c (slug, old_sq, new_sq)
join public.lessons l on l.slug = c.slug
where i.lesson_id = l.id and i.sq = c.old_sq;

-- Asking for a discount as in Quick Talk: another sentence, so its Turkish and its hint change too.
update public.lesson_items i
set sq = 'A munesh ma lir''?', tr = 'İndirim yapar mısınız?',
    note_tr = 'Standart: A mund të më bëni një zbritje?', note_sq = 'Në standard: A mund të më bëni një zbritje?'
from public.lessons l
where l.slug = 'prishtina-money' and i.lesson_id = l.id and i.sq = 'Ma ul pak.';

-- The same sentences inside the conversations.
update public.lessons
set guide_tr = replace(guide_tr, 'Mirë se vini! Ku shkojmë?', 'Mirë se vini! Ku po shkojmë?'),
    guide_sq = replace(guide_sq, 'Mirë se vini! Ku shkojmë?', 'Mirë se vini! Ku po shkojmë?')
where slug = 'dialogue-taxi' and concat(guide_tr, guide_sq) like '%Mirë se vini! Ku shkojmë?%';
update public.lessons
set guide_tr = replace(guide_tr, 'Sa mirë vjen era!', 'Sa e mirë po vjen era!'),
    guide_sq = replace(guide_sq, 'Sa mirë vjen era!', 'Sa e mirë po vjen era!')
where slug = 'dialogue-dinner' and concat(guide_tr, guide_sq) like '%Sa mirë vjen era!%';
update public.lessons
set situation = replace(situation, 'borxh', 'borgj'), situation_sq = replace(situation_sq, 'borxh', 'borgj')
where slug = 'prishtina-money' and concat(situation, situation_sq) like '%borxh%';

-- The example of the dictionary word "borxh" is the same sentence.
update public.expressions
set example_sq = 'Sa t''kom borgj?'
where example_sq = 'Sa borxh t''kom?';
