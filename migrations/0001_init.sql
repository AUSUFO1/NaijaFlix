-- Naijaflix catalog and visitor submissions (ADR 0003). D1 = SQLite.

CREATE TABLE movies (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  slug          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  year          INTEGER,                       -- release year, NULL until checked
  minutes       INTEGER,
  description   TEXT,
  youtube_id    TEXT NOT NULL,
  channel_name  TEXT NOT NULL,                 -- credited on every movie page (ADR 0001)
  channel_url   TEXT NOT NULL,
  poster        TEXT,                          -- TMDB or licensed poster URL, NULL = designed card
  status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','removed','dead')),
  licensed      INTEGER NOT NULL DEFAULT 0,    -- 1 only with a signed agreement (ADR 0007)
  featured      INTEGER NOT NULL DEFAULT 0,    -- shown in the home hero
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE actors (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  name  TEXT NOT NULL UNIQUE,
  slug  TEXT NOT NULL UNIQUE
);
CREATE TABLE movie_actors (
  movie_id  INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  actor_id  INTEGER NOT NULL REFERENCES actors(id) ON DELETE CASCADE,
  position  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (movie_id, actor_id)
);

CREATE TABLE genres (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  name  TEXT NOT NULL UNIQUE
);
CREATE TABLE movie_genres (
  movie_id  INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  genre_id  INTEGER NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (movie_id, genre_id)
);

-- Visitor submissions: all start as 'new' and are reviewed by a person.
CREATE TABLE requests (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  note        TEXT,
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','added','rejected')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE source_suggestions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  movie_id    INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  youtube_url TEXT NOT NULL,
  reason      TEXT,
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','accepted','rejected')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE takedowns (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  movie_id    INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL,                  -- owner, agent, viewer
  details     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','removed','rejected')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Reels (ADR 0008)
CREATE TABLE reels (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  platform        TEXT NOT NULL CHECK (platform IN ('youtube','instagram','tiktok')),
  embed_url       TEXT NOT NULL UNIQUE,
  creator_handle  TEXT NOT NULL,
  creator_url     TEXT NOT NULL,
  movie_id        INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  caption         TEXT,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','removed')),
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_movies_status_year ON movies(status, year);
CREATE INDEX idx_movies_title ON movies(title);
