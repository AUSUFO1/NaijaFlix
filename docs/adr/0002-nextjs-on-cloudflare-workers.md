# 0002 Next.js 16 + OpenNext on Cloudflare Workers (free plan)

Status: Accepted (2026-12-08)

## Context
Most visitors are on phones and share links on WhatsApp. Each movie needs its own title, preview image and crawlable page. ~/sports-bot is React+Vite (client rendered), which is weaker for previews and search engines. Alfijr already runs Next.js 16 on OpenNext.

## Decision
- Next.js 16 with the OpenNext Cloudflare adapter, deployed as a Worker (not Pages).
- Free plan only: 10 ms CPU per request, 100k requests a day, 3 MiB Worker size.
- Never enable `cacheComponents` (Worker hangs, error 1101).
- Non-secret values in `wrangler.jsonc` `vars`; secrets only in the dashboard (dashboard plain vars are wiped by deploys).
- Build `npx opennextjs-cloudflare build`, deploy `npx wrangler deploy` via Workers Builds on push to `main`. Wrangler needs Node 22.

## Consequences
Server-rendered pages with per-page metadata. Pages must be cheap: prefer static or cached rendering, few queries, no heavy libraries.
