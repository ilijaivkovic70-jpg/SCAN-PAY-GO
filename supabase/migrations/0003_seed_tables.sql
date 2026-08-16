-- Scan Pay Go — Korak 1.1: test stolovi za pilot
-- Pokreni ovaj fajl u celosti u Supabase dashboard-u: SQL Editor -> New query -> Run

insert into tables (slug, label) values
  ('sto-1', 'Sto 1'),
  ('sto-2', 'Sto 2'),
  ('sto-3', 'Sto 3')
on conflict (slug) do nothing;
