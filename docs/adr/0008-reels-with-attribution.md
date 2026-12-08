# 0008 Reels section, embedded and credited

Status: Accepted (2026-12-08)

## Context
Short nostalgia clips (classic scenes, funny moments, edits) drive sharing. They live on YouTube Shorts, Instagram and TikTok. Attribution is credit, not permission, so we only embed and never copy.

## Decision
- Embed through each platform's official embed. Never download, re-upload or re-host a reel.
- Every reel card shows the creator handle and platform and links to the original post and creator profile.
- "Submit a reel" form: link only, no file upload, no login. Status starts `pending`, reviewed before `active`.
- Creators can ask for removal any time: set `status = 'removed'` promptly.
- Click-to-load thumbnail, never the embed on page load. YouTube Shorts is the default (lightest).
- Health check hides reels whose original post was deleted or made private.
- Table `reels`: id (uuid), platform (youtube/instagram/tiktok), embed_url, creator_handle, creator_url, movie_id (optional), caption (optional), status (pending/active/removed), created_at.

## Consequences
Extra table and a review step. Instagram and TikTok embeds are heavy, so they load only after a tap.
