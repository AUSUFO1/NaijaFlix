# NaijaFlix

Free, no-signup home for classic Nollywood nostalgia. **Embed first, license next, host last.**

Decisions live in [docs/adr](docs/adr/README.md). This file holds every plan needed to build and run the project.

**Live:** https://naijaflix.oabubakar2019.workers.dev (every push to `main` deploys through Cloudflare Workers Builds; D1 database `naijaflix`).

## 1. Vision
- One clean place to find old Nollywood classics (Mr Ibu, Aki na Pawpaw and more) that are scattered across YouTube.
- Search and filter by name, year, actor, genre. No signup, no login. Land and watch.
- Free for users. Money later from ads around the player (never over it).
- Growth from nostalgia clips on social media sending people to the site.
- Unique feature later: upload a clip, we say what movie it is.

## 2. Rules for anyone building (see ADR 0001, 0005, 0007)
- Never download, scrape, rip or mirror video. Official YouTube embed only.
- No video files in R2 or downloads unless the title has `licensed = true` with a signed agreement on record.
- Credit and link the source channel on every movie page.
- No signup, login or forced popups. Ads only around the player.
- Contact/Takedown page works; a removal request sets `status = 'removed'` at once.
- Mobile first: check 375 px and 320 px, no sideways scroll.
- Free Cloudflare plan only. Never type or repeat secrets; name the variable, the owner pastes the value.
- Commits are one clean line, no AI mention.

## 3. Stack (ADR 0002, 0003)
Next.js 16 + OpenNext on a Cloudflare Worker, D1 database (`DB`), migrations in `migrations/`, cron for health checks. Push to `main` deploys (Workers Builds, about 3 minutes). Wrangler needs Node 22. Never enable `cacheComponents`.

## 4. Design (ADR 0004, 0005)
Warm near-black `#0F0B08`, cards `#1A1410`, cream `#F3E9D8`, muted `#A89A86`, gold `#E0A526` (buttons with dark text), green `#1F8A4C` (thin line and tag backgrounds only). Fraunces + Plus Jakarta Sans, 2 to 3 weights, `font-display: swap`. Poster cards, decade rows, CSS film-strip divider, SVG icons by hand, tiled grain, lazy posters and click-to-load embeds, reserved ad slots.

## 5. Data model (D1)
`movies`: id, title, slug (unique), year (nullable), description, youtube_id, channel_name, channel_url, poster, status (`active`/`removed`/`dead`), licensed (default 0), created_at.
`actors`, `movie_actors`, `genres`, `movie_genres` (join tables).
`requests` (movie suggestions), later `clip_submissions`, `analytics_events`.

## 6. Pages
- **Home:** see section 13.
- **Movie page:** player, cast, year, genre, synopsis, source channel credit, "More like this", share (WhatsApp first), Open Graph preview.
- **Browse/Filter:** name, year, actor, genre.
- **Request a Movie:** no login form (Resend, like Alfijr); also a demand signal.
- **Contact / Takedown.**

## 7. Roadmap
| Phase | Goal |
|---|---|
| 1 Discovery MVP (about 2 weeks) | 100 to 200 hand-collected embeds, search and filters, launch |
| Growth | "Remember this?" clips on TikTok, X, Reels, WhatsApp; track top titles |
| 2 Clip ID | Stage A crowd identification, then fingerprinting for licensed content (ADR 0006) |
| 3 Licensing | 3 to 5 outreach messages, rev-share deals, R2 hosting for licensed titles only (ADR 0007) |
| Ads | After traffic: display ads around the player |

## 8. Task list
1. [x] Repo created and connected (AUSUFO1/NaijaFlix, branch `main`).
2. [x] ADRs and this plan.
3. [ ] Scaffold Next.js 16 + OpenNext, `wrangler.jsonc`, local D1.
4. [ ] Home preview with design system and placeholder titles.
5. [ ] D1 migration for `movies` and friends; seed 20 to 30 titles.
6. [ ] Movie page with click-to-load embed and source credit.
7. [ ] Search and filters (title, actor, year, genre).
8. [ ] Request-a-Movie form, Contact/Takedown page.
9. [ ] WhatsApp share and Open Graph previews, sitemap.
10. [ ] Deploy on Workers, connect domain, set `NEXT_PUBLIC_SITE_URL`.
11. [ ] Cron health check for dead `youtube_id`s (hide, or show "Watch on YouTube").
12. [ ] Draft 3 to 5 rights-holder pitches.
13. [ ] Plan clip-ID Stage A (community queue).
14. [ ] Reels: table, "Submit a reel" link form, review queue, health check.
15. [ ] "Suggest a better source" form per movie (/suggest-source?movie=slug): YouTube link + reason, reviewed before the source is swapped. Store in D1 table `source_suggestions`.

## 9. Growth
Nostalgia is the engine: short credited scene clips on TikTok, X, Reels, Facebook, Shorts, each linking to the site; polls ("Aki or Pawpaw?"); WhatsApp groups and status; "Request a movie" as community; most-clicked titles become the pitch to rights holders. Register the name, domain and social handles now.

## 10. Risks
| Risk | Mitigation |
|---|---|
| Copyright claims | Embed only, credit sources, fast takedowns, license before hosting |
| Video removed or made private | Cron health check hides dead ids |
| Embedding disabled by owner | Show "Watch on YouTube" link |
| Idea copied | Speed, relationships, licensed deals, clip ID (the idea alone is not protectable) |
| Slow mobile | Light pages, lazy loading, little JS |
| Ad network rejection | Embed-only with clear sourcing; apply once traffic and content are clean |

## 11. Open questions
- First 100 to 200 titles and their sources.
- Which rights holders to approach first.
- Domain choice and availability.
- Ad network and timing.
- Budget and timing for a lawyer.

## 12. Reels (ADR 0008)
Short nostalgia clips, always credited. Embed only (YouTube Shorts default, Instagram, TikTok), never download or re-host. Each card shows creator handle and platform, linking to the original post. "Submit a reel" is link only, no upload, no login, reviewed before live. Removal on request (`status = 'removed'`). Click-to-load thumbnail. Health check hides deleted or private posts.
Table `reels`: id (uuid), platform, embed_url, creator_handle, creator_url, movie_id (optional), caption (optional), status (pending/active/removed), created_at.

## 13. Homepage structure (9 content sections + 2 reserved ad slots)
1. Top bar: logo, search
2. Hero: featured classic, Play button
3. Quick filters: genre, actor, year chips
4. Trending nostalgia (most watched this week)
5. Ad slot (reserved, fixed height, empty)
6. Reels
7. Decade rows: The 90s, 2000s Classics, 2010s
8. Browse by actor (faces, tap to filter)
9. Ad slot (reserved, fixed height)
10. Request a movie (one box, no login)
11. Footer: about, contact, takedown

## 14. Accent update (ADR 0009)
Bright green #22C55E leads (logo N, Play, links, search focus); gold #E0A526 only for year tags; dark text on green and gold buttons. Section 4's gold-led palette is superseded. MVP posters are official YouTube thumbnails cropped to portrait.

## 15. Design update (ADR 0010)
Clean light and dark themes with a toggle, one font (Plus Jakarta Sans), pure gold brand colour and a bent gold logo. Grain, film strip, gradients and green are removed. Sections 4 and 14 are superseded.
