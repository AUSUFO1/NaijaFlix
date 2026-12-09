# 0007 Licensing before hosting; R2 only for licensed titles

Status: Accepted (2026-12-08)

## Context
Hosting and downloads are only safe with a signed agreement.

## Decision
- `movies.licensed` defaults to false. Only a title with a signed agreement on record may be stored in R2 (no egress fees) with watch and download enabled.
- Approach rights holders (producers, estates, distributors and channel owners) with traffic data as proof of demand.

## Consequences
No R2 binding is created until the first signed license.
