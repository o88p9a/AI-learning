-- $1 question text, $2 question vector, $3 the user's groups
WITH keyword AS (
  SELECT id, row_number() OVER (ORDER BY ts_rank_cd(search, query) DESC) AS position
  FROM chunks, websearch_to_tsquery('english', $1) AS query
  WHERE search @@ query AND groups && $3
  ORDER BY position LIMIT 50
),
nearest AS MATERIALIZED (
  SELECT id, embedding <=> $2 AS distance
  FROM chunks
  WHERE groups && $3
  ORDER BY distance LIMIT 50
),
vector AS (
  SELECT id, row_number() OVER (ORDER BY distance) AS position FROM nearest
)
SELECT id, sum(1.0 / (60 + position)) AS score
FROM (SELECT * FROM keyword UNION ALL SELECT * FROM vector) AS hits
GROUP BY id
ORDER BY score DESC
LIMIT 20;
