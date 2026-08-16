-- Scan Pay Go — Korak 1.3: test stavke menija za ručni unos računa
-- Pokreni ovaj fajl u celosti u Supabase dashboard-u: SQL Editor -> New query -> Run

insert into menu_items (name, price, category) values
  ('Espresso', 180, 'Pića'),
  ('Kapućino', 250, 'Pića'),
  ('Koka-kola 0.25l', 220, 'Pića'),
  ('Sendvič', 450, 'Hrana'),
  ('Kroasan', 280, 'Hrana')
on conflict do nothing;
