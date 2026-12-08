# 0011 Logo: clean gold wordmark with a cinema-screen curve

Status: Accepted (2026-12-08). Replaces the logo part of 0010.

## Context
The bent SVG text and the play-frame icon looked odd next to a standard streaming logo such as Netflix's.

## Decision
- Wordmark only: NAIJAFLIX in Bebas Neue (tall condensed capitals), pure gold.
- Cinema-screen curve: outer letters slightly taller than the middle ones, so the top and bottom edges dip toward the centre. Done with a per-letter vertical scale, so the text stays real text.
- Letters rise in one by one on first load; no motion with reduced-motion settings.
- App icon and favicon: a gold "N" on a near-black rounded square (`src/app/icon.svg`).
- Bebas Neue is also used for the big hero title. Body text stays Plus Jakarta Sans.

## Consequences
One extra font file (one weight). The same wordmark is used in the header and the footer.
