-- An opaque, temporary base URL for a sandboxed viewer that cannot send console cookies.
CREATE TABLE share_views (
  view_key text PRIMARY KEY,
  share_id uuid NOT NULL REFERENCES shares ON DELETE CASCADE,
  viewer_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  session_hash text NOT NULL REFERENCES sessions(id_hash) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX share_views_expiry ON share_views(expires_at);
CREATE INDEX share_views_session ON share_views(session_hash);
