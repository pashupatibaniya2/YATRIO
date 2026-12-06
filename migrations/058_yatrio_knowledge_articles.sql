CREATE TABLE IF NOT EXISTS yatrio_knowledge_articles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title varchar(160) NOT NULL,
 audience varchar(20) NOT NULL CHECK (audience IN ('passenger','operator','both')),
 keywords text[] NOT NULL DEFAULT '{}',
 answer text NOT NULL,
 links jsonb NOT NULL DEFAULT '[]'::jsonb,
 active boolean NOT NULL DEFAULT true,
 updated_by text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT yatrio_knowledge_articles_title_nonempty CHECK (length(trim(title)) > 0),
 CONSTRAINT yatrio_knowledge_articles_answer_nonempty CHECK (length(trim(answer)) > 0)
);
CREATE INDEX IF NOT EXISTS yatrio_knowledge_articles_active_audience_idx
 ON yatrio_knowledge_articles(active,audience,updated_at DESC);