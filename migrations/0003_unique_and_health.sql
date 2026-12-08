-- One film per YouTube video, so the same upload can never be added twice.
CREATE UNIQUE INDEX IF NOT EXISTS idx_movies_youtube ON movies(youtube_id);
-- Daily health check (scripts in src/worker.ts): when the video was last confirmed playable.
ALTER TABLE movies ADD COLUMN checked_at TEXT;
ALTER TABLE movies ADD COLUMN dead_reason TEXT;
ALTER TABLE reels ADD COLUMN checked_at TEXT;
