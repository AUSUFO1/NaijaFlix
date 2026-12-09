# 0012 Admin behind Cloudflare Access

Status: Accepted (2026-12-08)

## Context
The site needs an admin area to add films and reels, review visitor messages and switch ads on or off. Visitors have no accounts, so we do not want to build a login system.

## Decision
- The admin lives at `/admin` and is protected by Cloudflare Access (free plan) on the site's own domain.
- Every admin page and server action also verifies the Access signed token (`Cf-Access-Jwt-Assertion`) against `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`. Anyone without a valid token gets "not found".
- Local development is allowed without Access.
- Site switches (such as `ads_live`) are stored in a D1 `settings` table so they change without a deploy.

## Consequences
No passwords stored by us. Until a custom domain with Access is in place, `/admin` is unreachable in production, and catalogue changes go through scripts and migrations.
