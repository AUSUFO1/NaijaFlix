# 0001 Embed-only, never re-host video

Status: Accepted (2026-12-08)

## Context
Original idea: download classics from YouTube and serve them from our own bucket. That makes us the publisher: copyright infringement, YouTube terms breach, and risk of Cloudflare, registrar and ad-network action. Ads or no ads, a "remove on request" notice and "it is already public" do not change this.

## Decision
- Play films only through the official YouTube embed (iframe or IFrame API). Do not strip branding or hide the source.
- Never download, scrape, rip or mirror video files.
- Credit and link the source channel on every movie page.
- If an owner disables embedding, show a "Watch on YouTube" link.
- A working Contact/Takedown page. Removal = `status = 'removed'`, done promptly.
- Prefer official or producer-linked channels over random re-uploaders.

## Consequences
Lower legal risk and no storage cost. We depend on the owners keeping videos up, so a health check hides dead ids (see ADR 0013). Value comes from the catalog, search and clip identification, not from the files.
