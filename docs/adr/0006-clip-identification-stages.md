# 0006 Clip identification in stages

Status: Accepted (2026-12-08)

## Context
"What movie is this?" is the unique feature. Automatic matching needs reference data, and we must not download YouTube videos to build it.

## Decision
- Stage A (no video processing): users describe scene, actors or quotes; search matches catalog fields; unmatched go to a community "Help identify" queue where others suggest titles.
- Stage B: audio and frame fingerprinting, only for licensed files supplied by rights holders.
- Stage C: partnerships for reference data.
- Keep matching internals private; tell partners the benefit, not the method.

## Consequences
Stage A ships without any copyrighted media. Stages B and C wait for licenses.
