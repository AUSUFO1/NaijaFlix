# Naijaflix

A free, no-signup home for classic Nollywood films. Search by title, actor, genre or decade, then watch through the official YouTube player. Every film credits its source channel.

## Principles
- **Embed only.** Videos play through the official YouTube (or Instagram) embed. Nothing is downloaded, re-hosted or mirrored ([ADR 0001](docs/adr/0001-embed-only-no-rehosting.md)).
- **Credit every source.** Each film and reel links back to the channel or creator that posted it.
- **Fast takedowns.** Rights holders can use the takedown form; a removal hides the title at once.
- **Mobile first.** Built and checked at 375 px, with light pages and click-to-load players.
- **No accounts.** No signup, no login, no forced popups. Ads, if switched on, sit around the player, never over it.

## Features
- Home rows by genre, decade and actor, 8 per row with "More" pages
- Search panel with live suggestions and close matches when nothing is found
- Actor pages with co-stars and a category filter; A to Z actor list
- Reels: short credited clips in an on-site vertical player, linked to the full film when known
- Visitor forms: request a film (checks the catalogue first), suggest a better source, takedown
- Internal admin for films, reels, the inbox and site switches ([ADR 0012](docs/adr/0012-admin-behind-cloudflare-access.md))
- Daily health check that hides videos that were deleted, made private or blocked ([ADR 0013](docs/adr/0013-daily-health-check.md))

## Stack
Next.js 16 with OpenNext on Cloudflare Workers, Cloudflare D1 (SQLite) for the catalogue, a cron trigger for the health check. See [docs/adr](docs/adr/README.md) for the reasoning behind each choice.

## Run locally
Requires Node 22.12 or newer.

```bash
npm install
npx wrangler d1 migrations apply naijaflix --local
npx wrangler d1 execute naijaflix --local --file seed/0001_first_films.sql   # repeat for the other seed files
npm run dev
```

## Configuration
| Name | Where | Purpose |
|---|---|---|
| `DB` | `wrangler.jsonc` | D1 binding. Set `database_id` to your own database. |
| `YOUTUBE_API_KEY` | Worker secret, and `.env.local` for scripts | Health check and catalogue scripts (YouTube Data API v3) |
| `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD` | Worker vars | Cloudflare Access check for `/admin` |
| `NEXT_PUBLIC_SITE_URL` | Worker vars | Canonical URL for links and previews |

Secrets are never committed. `.env*` files are ignored by git.

## Catalogue scripts
- `scripts/collect-films.mjs`: finds embeddable full-length films on YouTube and saves candidates (not committed).
- `scripts/build-catalog.mjs`: picks classic titles from the candidates and writes seed SQL.
- `scripts/collect-reels.mjs` and `scripts/link-reels.mjs`: collect Shorts and link them to films.

## Deploy
Pushes to `main` build and deploy through Cloudflare Workers Builds (`npx opennextjs-cloudflare build` then `deploy`). Apply new migrations with `wrangler d1 migrations apply naijaflix --remote`.

## Takedowns
If you own a film or clip listed here and want it removed, use the Takedown page on the site. Requests are handled quickly.
