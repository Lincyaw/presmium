-- Keep identity-provider claims separate from the author's display preferences.
ALTER TABLE users ADD COLUMN display_name text, ADD COLUMN locale text CHECK (locale IN ('zh-CN','en'));
ALTER TABLE sessions ADD COLUMN device_id uuid NOT NULL DEFAULT gen_random_uuid(),
  ADD COLUMN device_kind text NOT NULL DEFAULT 'browser',
  ADD COLUMN last_active timestamptz NOT NULL DEFAULT now();
CREATE UNIQUE INDEX session_device ON sessions(device_id);
CREATE INDEX sessions_by_user ON sessions(user_id, expires_at);

-- One personal workspace per owner. Invitations are accepted in the console by a verified address.
CREATE TABLE workspace_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  email text NOT NULL,
  member_id uuid REFERENCES users ON DELETE CASCADE,
  role text NOT NULL CHECK(role IN ('editor','reader')),
  created_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  UNIQUE(owner_id,email), UNIQUE(owner_id,member_id),
  CHECK(owner_id <> member_id),
  CHECK((member_id IS NULL) = (accepted_at IS NULL))
);
CREATE INDEX workspace_invites ON workspace_members(email) WHERE member_id IS NULL;
ALTER TABLE shares ADD COLUMN audience text NOT NULL DEFAULT 'link' CHECK(audience IN ('link','members')),
  ADD COLUMN allow_copy boolean NOT NULL DEFAULT true;
ALTER TABLE access_tokens ADD COLUMN document_id text;
