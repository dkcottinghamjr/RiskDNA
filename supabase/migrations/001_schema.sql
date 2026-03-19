-- 001_schema.sql
-- RiskDNA schema migration

-- ============================================================
-- EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLES
-- ============================================================

-- advisors
CREATE TABLE IF NOT EXISTS advisors (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  firm_name    text,
  display_name text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- clients
CREATE TABLE IF NOT EXISTS clients (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  advisor_id        uuid NOT NULL REFERENCES advisors(id) ON DELETE CASCADE,
  name              text NOT NULL,
  email             text NOT NULL,
  assessment_status text NOT NULL DEFAULT 'invited'
    CHECK (assessment_status IN ('invited', 'in_progress', 'completed')),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

-- invitations
CREATE TABLE IF NOT EXISTS invitations (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id    uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  advisor_id   uuid NOT NULL REFERENCES advisors(id),
  token        uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  status       text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'sent', 'opened', 'completed', 'expired')),
  sent_at      timestamptz,
  opened_at    timestamptz,
  completed_at timestamptz,
  expires_at   timestamptz NOT NULL DEFAULT (now() + INTERVAL '30 days'),
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- assessment_responses
CREATE TABLE IF NOT EXISTS assessment_responses (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id     uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  invitation_id uuid NOT NULL REFERENCES invitations(id),
  responses     jsonb NOT NULL,
  raw_scores    jsonb NOT NULL DEFAULT '{}',
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- profiles
CREATE TABLE IF NOT EXISTS profiles (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id    uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  profile_type text NOT NULL,
  dimensions   jsonb NOT NULL,
  confidence   integer NOT NULL,
  flags        text[] NOT NULL DEFAULT '{}',
  version      integer NOT NULL DEFAULT 1,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- profile_history
CREATE TABLE IF NOT EXISTS profile_history (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id  uuid NOT NULL REFERENCES clients(id),
  profile_id uuid NOT NULL REFERENCES profiles(id),
  snapshot   jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- UPDATED_AT TRIGGER FOR CLIENTS
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER clients_set_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- AUTO-CREATE ADVISOR ON USER SIGNUP
-- ============================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.advisors (user_id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- INDEXES
-- ============================================================

-- advisors
CREATE INDEX IF NOT EXISTS idx_advisors_user_id ON advisors(user_id);

-- clients
CREATE INDEX IF NOT EXISTS idx_clients_advisor_id        ON clients(advisor_id);
CREATE INDEX IF NOT EXISTS idx_clients_assessment_status ON clients(assessment_status);
CREATE INDEX IF NOT EXISTS idx_clients_email             ON clients(email);

-- invitations
CREATE INDEX IF NOT EXISTS idx_invitations_client_id  ON invitations(client_id);
CREATE INDEX IF NOT EXISTS idx_invitations_advisor_id ON invitations(advisor_id);
CREATE INDEX IF NOT EXISTS idx_invitations_token      ON invitations(token);
CREATE INDEX IF NOT EXISTS idx_invitations_status     ON invitations(status);
CREATE INDEX IF NOT EXISTS idx_invitations_expires_at ON invitations(expires_at);

-- assessment_responses
CREATE INDEX IF NOT EXISTS idx_assessment_responses_client_id     ON assessment_responses(client_id);
CREATE INDEX IF NOT EXISTS idx_assessment_responses_invitation_id ON assessment_responses(invitation_id);

-- profiles
CREATE INDEX IF NOT EXISTS idx_profiles_client_id    ON profiles(client_id);
CREATE INDEX IF NOT EXISTS idx_profiles_profile_type ON profiles(profile_type);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at   ON profiles(created_at DESC);

-- profile_history
CREATE INDEX IF NOT EXISTS idx_profile_history_client_id  ON profile_history(client_id);
CREATE INDEX IF NOT EXISTS idx_profile_history_profile_id ON profile_history(profile_id);

-- ============================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE advisors            ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients             ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations         ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_history     ENABLE ROW LEVEL SECURITY;
