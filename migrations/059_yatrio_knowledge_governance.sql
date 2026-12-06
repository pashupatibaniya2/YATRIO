ALTER TABLE yatrio_knowledge_articles
 ADD COLUMN IF NOT EXISTS pending_change jsonb,
 ADD COLUMN IF NOT EXISTS pending_by text,
 ADD COLUMN IF NOT EXISTS pending_at timestamptz,
 ADD COLUMN IF NOT EXISTS version integer NOT NULL DEFAULT 1;
CREATE TABLE IF NOT EXISTS yatrio_knowledge_audit (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 article_id uuid,
 action varchar(30) NOT NULL,
 version integer,
 actor text NOT NULL,
 snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS yatrio_knowledge_audit_article_idx ON yatrio_knowledge_audit(article_id,created_at DESC);
CREATE TABLE IF NOT EXISTS yatrio_unanswered_questions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 normalized_question varchar(240) NOT NULL UNIQUE,
 occurrences integer NOT NULL DEFAULT 1,
 first_seen timestamptz NOT NULL DEFAULT now(),
 last_seen timestamptz NOT NULL DEFAULT now(),
 status varchar(20) NOT NULL DEFAULT 'open' CHECK(status IN ('open','reviewed','dismissed'))
);