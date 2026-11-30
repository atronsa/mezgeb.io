-- Release-notes list, filled by POST /api/subscribe (worker/index.ts).
-- Addresses are stored trimmed and lower-cased, so the primary key is unique
-- per mailbox. No IP addresses or other personal data are kept.
CREATE TABLE subscribers (
  email           TEXT PRIMARY KEY,
  created_at      TEXT NOT NULL,             -- ISO 8601, UTC
  source          TEXT NOT NULL DEFAULT 'footer',
  confirmed_at    TEXT,                      -- set once double opt-in exists
  unsubscribed_at TEXT                       -- set on unsubscribe; row is kept
);
