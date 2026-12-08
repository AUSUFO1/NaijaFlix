# 0005 Mobile performance rules and reserved ad slots

Status: Accepted (2026-12-08)

## Context
Mostly phones on slow, expensive data. Ads come later but must not shift the layout when added.

## Decision
- Grain: a tiny tiled background image, never a fixed full-screen overlay (stutters on cheap Android).
- Film-strip dividers in pure CSS, no images.
- Lazy-load posters. Embeds load only after a tap on a poster with a play button (click-to-load facade), so no YouTube JS on first paint.
- Minimal client JS. Check every page at 375 px and 320 px for sideways scroll.
- Reserve fixed-height ad slots below the player and between decade rows now (empty, same height as the future ad). Never over or inside the video.
- No signup, login or forced popups.

## Consequences
Fast first load; adding ads later causes no layout shift.
