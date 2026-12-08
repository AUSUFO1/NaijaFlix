# 0004 Warm dark + gold design system

Status: Accepted (2026-12-08). Accent colour superseded by 0009.

## Context
Premium nostalgic feel without copying Netflix red. User rejected purple-pink gradients, pill buttons and icon packs (Lucide) on other sites.

## Decision
Colours: background `#0F0B08`, cards `#1A1410`, text cream `#F3E9D8`, muted `#A89A86`, accent cinema gold `#E0A526`, green `#1F8A4C`.
- Green is only for the thin line and tag backgrounds with cream text. Never as text on dark (too dim).
- Gold buttons use dark text, not cream.
Fonts: Fraunces (headings, titles), Plus Jakarta Sans (body). 2 to 3 weights each, `font-display: swap`.
Style: poster-first portrait cards, small rounded corners (no pills), year in gold, decade rows ("The 90s"), film-strip divider drawn in CSS, hand-drawn SVG icons only, logo "NAIJAFLIX" in Fraunces with a gold N.
Swipe rows are keyboard scrollable.

## Consequences
Consistent look. Contrast checked for every text colour on its background.
