# 0010 Clean light and dark themes, pure gold bent logo

Status: Accepted (2026-12-08). Supersedes 0004 and 0009 for colour, fonts and decoration.

## Context
The warm-brown, grain and film-strip look felt "AI made" to the founder. Reference: Netflix's plain, confident pages (white, bold sans, one strong brand colour).

## Decision
- Two themes: light and dark. Follows the phone's setting; a small toggle saves the choice. A short inline script sets it before first paint (no flash).
- Light: white #FFFFFF, surface #F4F4F2, text #141414. Dark: neutral #0B0B0B, surface #171717, text #F5F5F5.
- Gold is the brand colour: logo, Play and Request buttons, year tags, focus rings. Buttons use dark text.
- Logo: NAIJAFLIX in bold gold, bent along a gentle arc (SVG text on a path).
- One font family, Plus Jakarta Sans 500/700/800. Fraunces is dropped.
- Removed: grain background, CSS film-strip dividers, gradients, green accent.
- Kept from 0005: lazy loading, reserved ad slots, click-to-load embeds, 375/320 px checks.

## Consequences
Cleaner, lighter, faster. Gold text on white is low contrast, so gold text is limited to the large logo; small text stays black or grey.
