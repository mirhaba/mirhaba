-- Three Albanian lesson sentences, worded the way the owner (a native speaker) says them. Can run twice: afterwards nothing matches.
update public.lesson_items i
set sq = c.new_sq
from (values
  ('telling-time', 'tre e një çerek', 'tre e pesëmbëdhjetë'),
  ('telling-time', 'tre pa një çerek', 'tre pa pesëmbëdhjetë'),
  ('sq-verbs-consonant', 'Mbyllim në orën nëntë.', 'E mbyllim në orën nëntë.')
) as c (slug, old_sq, new_sq)
join public.lessons l on l.slug = c.slug
where i.lesson_id = l.id and i.sq = c.old_sq;
