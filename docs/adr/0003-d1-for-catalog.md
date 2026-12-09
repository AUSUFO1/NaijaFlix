# 0003 Cloudflare D1 for the catalog

Status: Accepted (2026-12-08)

## Context
Supabase or Postgres were considered. D1 runs on the same platform as the site, with migrations, on the free plan. One less account, same platform, no secrets for the database.

## Decision
- D1 database `naijaflix`, binding `DB`, SQL migrations in `migrations/`.
- Cast and genre in join tables (`actors`, `movie_actors`, `genres`, `movie_genres`) so filters stay fast and simple.
- KV only if caching is needed later.
- Cron trigger for the dead-embed health check.

## Consequences
D1 is SQLite: simple queries, LIKE or FTS5 for search. If we outgrow it, a new ADR can move to Postgres.
