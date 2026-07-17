-- Run this SQL in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql/new)

----------------------------------------------------------------------
-- 1. CANONICAL TOPICS (curated seed table)
----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS topics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  icon TEXT DEFAULT '',
  color TEXT DEFAULT '#8b5cf6',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed canonical topics (idempotent via ON CONFLICT)
INSERT INTO topics (slug, display_name, icon, color) VALUES
  ('python', 'Python', 'language-python', '#eab308'),
  ('javascript', 'JavaScript', 'language-javascript', '#f59e0b'),
  ('java', 'Java', 'language-java', '#ef4444'),
  ('datastructures', 'Data Structures', 'xml', '#10b981'),
  ('oops', 'OOPS', 'cube-outline', '#a855f7'),
  ('dbms', 'DBMS', 'database-outline', '#3b82f6'),
  ('complexity', 'Space & Time', 'chart-bell-curve', '#06b6d4'),
  ('algorithms', 'Algorithms', 'graph-outline', '#ef4444')
ON CONFLICT (slug) DO NOTHING;

----------------------------------------------------------------------
-- 2. SUBTOPICS (dynamic, per-topic focus areas)
----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subtopics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  topic_slug TEXT NOT NULL REFERENCES topics(slug) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  display_name TEXT NOT NULL,
  usage_count INTEGER DEFAULT 0,
  created_by_user BOOLEAN DEFAULT false,
  difficulty TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(topic_slug, slug)
);

CREATE INDEX IF NOT EXISTS idx_subtopics_topic ON subtopics(topic_slug);
CREATE INDEX IF NOT EXISTS idx_subtopics_usage ON subtopics(topic_slug, usage_count DESC);

-- Helper function to increment subtopic usage
CREATE OR REPLACE FUNCTION increment_subtopic_usage(
  p_topic_slug TEXT,
  p_slug TEXT
) RETURNS void AS $$
BEGIN
  UPDATE subtopics SET usage_count = usage_count + 1
  WHERE topic_slug = p_topic_slug AND slug = p_slug;
END;
$$ LANGUAGE plpgsql;

----------------------------------------------------------------------
-- 3. GENERATED QUESTIONS (add hierarchical columns)
----------------------------------------------------------------------
ALTER TABLE generated_questions ADD COLUMN IF NOT EXISTS topic_slug TEXT;
ALTER TABLE generated_questions ADD COLUMN IF NOT EXISTS subtopic_slug TEXT;

-- Backfill topic_slug from the old topic field for existing rows
UPDATE generated_questions SET topic_slug = LOWER(TRIM(SPLIT_PART(topic, ':', 1)))
WHERE topic_slug IS NULL;

CREATE INDEX IF NOT EXISTS idx_gq_topic_slug ON generated_questions(topic_slug);
CREATE INDEX IF NOT EXISTS idx_gq_subtopic_slug ON generated_questions(topic_slug, subtopic_slug);

----------------------------------------------------------------------
-- 4. USER STATS (existing, kept as-is)
----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_stats (
  id TEXT PRIMARY KEY,
  total_solved INTEGER NOT NULL DEFAULT 0,
  days_active INTEGER NOT NULL DEFAULT 0,
  daily_activity JSONB NOT NULL DEFAULT '{}',
  topic_progress JSONB NOT NULL DEFAULT '{}',
  topic_order JSONB NOT NULL DEFAULT '[]',
  targets JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS topic_order JSONB NOT NULL DEFAULT '[]';
ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS targets JSONB NOT NULL DEFAULT '{}';

ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own stats" ON user_stats;
CREATE POLICY "Users can read own stats"
  ON user_stats FOR SELECT
  USING (id = current_setting('request.jwt.claims')::json->>'sub');

DROP POLICY IF EXISTS "Users can upsert own stats" ON user_stats;
CREATE POLICY "Users can upsert own stats"
  ON user_stats FOR INSERT
  WITH CHECK (id = current_setting('request.jwt.claims')::json->>'sub');

DROP POLICY IF EXISTS "Users can update own stats" ON user_stats;
CREATE POLICY "Users can update own stats"
  ON user_stats FOR UPDATE
  USING (id = current_setting('request.jwt.claims')::json->>'sub');

----------------------------------------------------------------------
-- 5. SAVED QUESTIONS (existing, kept as-is)
----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS saved_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  question_data JSONB NOT NULL,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, question_id)
);

ALTER TABLE saved_questions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own saved questions" ON saved_questions;
CREATE POLICY "Users can read own saved questions"
  ON saved_questions FOR SELECT
  USING (user_id = current_setting('request.jwt.claims')::json->>'sub');

DROP POLICY IF EXISTS "Users can insert own saved questions" ON saved_questions;
CREATE POLICY "Users can insert own saved questions"
  ON saved_questions FOR INSERT
  WITH CHECK (user_id = current_setting('request.jwt.claims')::json->>'sub');

DROP POLICY IF EXISTS "Users can delete own saved questions" ON saved_questions;
CREATE POLICY "Users can delete own saved questions"
  ON saved_questions FOR DELETE
  USING (user_id = current_setting('request.jwt.claims')::json->>'sub');
