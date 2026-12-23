CREATE TABLE IF NOT EXISTS leaderboard (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 16),
  score INTEGER NOT NULL CHECK(score >= 0),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS leaderboard_ranking
ON leaderboard(score DESC, created_at ASC, id ASC);
