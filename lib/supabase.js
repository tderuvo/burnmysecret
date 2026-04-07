import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

/*
  ── Supabase SQL setup ─────────────────────────────────────
  Run this in your Supabase project → SQL Editor:

  CREATE TABLE secrets (
    id            UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
    content       TEXT        NOT NULL CHECK (char_length(content) <= 500),
    burn_after    TEXT        NOT NULL DEFAULT 'never'
                              CHECK (burn_after IN ('never', '24h', '7d')),
    burn_at       TIMESTAMPTZ,
    me_too_count  INTEGER     NOT NULL DEFAULT 0,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  ALTER TABLE secrets ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "read_active" ON secrets FOR SELECT
    USING (burn_at IS NULL OR burn_at > NOW());

  CREATE POLICY "insert_secret" ON secrets FOR INSERT
    WITH CHECK (true);

  CREATE POLICY "update_metoo" ON secrets FOR UPDATE
    USING (true) WITH CHECK (true);
  ──────────────────────────────────────────────────────────
*/
