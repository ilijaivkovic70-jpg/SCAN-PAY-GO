-- Scan Pay Go — Korak 0.3: RLS pravila za authenticated rolu (konobar/admin)
-- Pokreni ovaj fajl u celosti u Supabase dashboard-u: SQL Editor -> New query -> Run
--
-- Pre pokretanja: ručno kreiraj prvi admin nalog preko
-- Supabase dashboard -> Authentication -> Users -> Add user,
-- zatim ubaci odgovarajući red u staff tabelu, npr.:
--   insert into staff (auth_user_id, email, role)
--   values ('<auth_user_id_sa_dashboarda>', 'admin@primer.rs', 'admin');

-- ==========================================================================
-- staff — authenticated korisnik čita svoj sopstveni red
-- ==========================================================================
create policy "staff_read_own" on staff
  for select
  to authenticated
  using (auth_user_id = auth.uid());

-- ==========================================================================
-- tables — konobar/admin ažurira status stola i needs_attention
-- ==========================================================================
create policy "tables_authenticated_update" on tables
  for update
  to authenticated
  using (true)
  with check (true);

-- ==========================================================================
-- bill_items — konobar unosi/menja stavke računa (korak 1.3)
-- ==========================================================================
create policy "bill_items_authenticated_write" on bill_items
  for all
  to authenticated
  using (true)
  with check (true);

-- payments ostaje bez authenticated pravila do koraka 1.x — pristup
-- isključivo preko service_role ključa (webhook, korak 1.7).
