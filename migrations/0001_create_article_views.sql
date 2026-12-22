-- Matches the table that already exists in production, so applying this there is a no-op.
CREATE TABLE IF NOT EXISTS article_views (
	slug TEXT PRIMARY KEY,
	views INTEGER NOT NULL DEFAULT 0,
	updated_at TEXT DEFAULT (datetime('now'))
);
