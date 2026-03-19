-- 002_rls.sql
-- RiskDNA Row Level Security policies

-- ============================================================
-- ADVISORS
-- ============================================================

CREATE POLICY "advisors_select_own"
  ON advisors FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "advisors_update_own"
  ON advisors FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- CLIENTS
-- ============================================================

CREATE POLICY "clients_select_own"
  ON clients FOR SELECT
  USING (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "clients_insert_own"
  ON clients FOR INSERT
  WITH CHECK (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "clients_update_own"
  ON clients FOR UPDATE
  USING (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "clients_delete_own"
  ON clients FOR DELETE
  USING (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  );

-- ============================================================
-- INVITATIONS
-- ============================================================

CREATE POLICY "invitations_select_own"
  ON invitations FOR SELECT
  USING (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "invitations_insert_own"
  ON invitations FOR INSERT
  WITH CHECK (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "invitations_update_own"
  ON invitations FOR UPDATE
  USING (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    advisor_id IN (
      SELECT id FROM advisors WHERE user_id = auth.uid()
    )
  );

-- ============================================================
-- ASSESSMENT_RESPONSES — deny all authenticated access (service role only)
-- ============================================================

-- No policies created; RLS is enabled so all authenticated/anon
-- requests are denied by default. Only the service-role key
-- (which bypasses RLS) may read or write this table.

-- ============================================================
-- PROFILES
-- ============================================================

CREATE POLICY "profiles_select_own"
  ON profiles FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients
      WHERE advisor_id IN (
        SELECT id FROM advisors WHERE user_id = auth.uid()
      )
    )
  );

-- ============================================================
-- PROFILE_HISTORY
-- ============================================================

CREATE POLICY "profile_history_select_own"
  ON profile_history FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients
      WHERE advisor_id IN (
        SELECT id FROM advisors WHERE user_id = auth.uid()
      )
    )
  );
