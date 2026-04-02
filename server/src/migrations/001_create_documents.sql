-- Migration 001: Create documents table
-- Run via: npm run db:migrate (from server/ or root)

-- Enable pgcrypto for gen_random_uuid() if not already present
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS documents (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT        NOT NULL    DEFAULT 'Untitled Document',
  -- Serialised Yjs binary state (Y.encodeStateAsUpdate output).
  -- NULL means the document has never been persisted (brand new).
  content     BYTEA,
  created_at  TIMESTAMPTZ NOT NULL    DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL    DEFAULT NOW()
);

-- Keep updated_at current automatically on every row update
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_documents_updated_at ON documents;
CREATE TRIGGER trg_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE PROCEDURE set_updated_at();

-- Optional: index for listing documents sorted by most-recently updated
CREATE INDEX IF NOT EXISTS idx_documents_updated_at ON documents (updated_at DESC);
