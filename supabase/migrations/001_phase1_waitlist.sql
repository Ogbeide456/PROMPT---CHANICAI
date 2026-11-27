-- Phase 1 MVP Waitlist Schema for PromptChanic (Supabase / PostgreSQL)
-- Matches docs/ARCHITECTURE.md Section 4.1 (FR-102 through FR-112)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE waitlist_status AS ENUM ('pending', 'confirmed', 'unsubscribed');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE token_purpose AS ENUM ('confirm_waitlist', 'unsubscribe_waitlist');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS waitlist_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  status waitlist_status NOT NULL DEFAULT 'pending',
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_timestamp TIMESTAMPTZ NOT NULL,
  consent_policy_version TEXT NOT NULL DEFAULT 'v1.0-template',
  signup_source TEXT NOT NULL DEFAULT 'hero',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  launch_notified_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_waitlist_launch_ready
  ON waitlist_subscribers (status)
  WHERE status = 'confirmed' AND launch_notified_at IS NULL;

CREATE TABLE IF NOT EXISTS waitlist_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id UUID NOT NULL REFERENCES waitlist_subscribers(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  purpose token_purpose NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_waitlist_tokens_subscriber
  ON waitlist_tokens (subscriber_id, purpose)
  WHERE used_at IS NULL;

CREATE TABLE IF NOT EXISTS api_rate_limits (
  key TEXT PRIMARY KEY,
  window_start TIMESTAMPTZ NOT NULL,
  request_count INT NOT NULL DEFAULT 1
);

-- Enforce strict server-only access via service role (zero public anon access)
ALTER TABLE waitlist_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_rate_limits ENABLE ROW LEVEL SECURITY;
