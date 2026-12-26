-- Postgres with pgvector
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
  id          text PRIMARY KEY,          -- document id + position
  document_id text NOT NULL,
  groups      text[] NOT NULL,           -- who may read it
  title       text NOT NULL,
  body        text NOT NULL,
  hash        text NOT NULL,             -- skip re-embedding when unchanged
  model       text NOT NULL,             -- vectors from two models never mix
  embedding   halfvec(1024) NOT NULL,    -- 2 bytes per number instead of 4
  search      tsvector GENERATED ALWAYS AS
              (to_tsvector('english', title || ' ' || body)) STORED
);

CREATE INDEX ON chunks USING hnsw (embedding halfvec_cosine_ops)
  WITH (m = 16, ef_construction = 64);
CREATE INDEX ON chunks USING gin (search);
CREATE INDEX ON chunks USING gin (groups);
CREATE INDEX ON chunks (document_id);
