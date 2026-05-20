CREATE TABLE IF NOT EXISTS dictionary_entries (
  word text PRIMARY KEY,
  phonetic text NOT NULL DEFAULT '',
  definition_en text NOT NULL DEFAULT '',
  translation_zh text NOT NULL DEFAULT '',
  pos text NOT NULL DEFAULT '',
  collins integer,
  oxford boolean NOT NULL DEFAULT false,
  tag text NOT NULL DEFAULT '',
  bnc integer,
  frq integer,
  exchange text NOT NULL DEFAULT '',
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  audio text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'ecdict',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS dictionary_entries_translation_idx
  ON dictionary_entries USING gin (to_tsvector('simple', translation_zh));

CREATE INDEX IF NOT EXISTS dictionary_entries_definition_idx
  ON dictionary_entries USING gin (to_tsvector('english', definition_en));

CREATE INDEX IF NOT EXISTS dictionary_entries_tag_idx
  ON dictionary_entries (tag);

CREATE INDEX IF NOT EXISTS dictionary_entries_oxford_idx
  ON dictionary_entries (oxford)
  WHERE oxford = true;
