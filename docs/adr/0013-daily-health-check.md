# 0013 Daily health check for embedded videos

Status: Accepted (2026-12-08)

## Context
Embedded videos can be deleted, made private, have embedding turned off or be blocked in Nigeria. A dead player is a poor experience.

## Decision
- A cron trigger runs once a day and asks the YouTube Data API about every film and YouTube reel, in batches of 50 (1 quota unit per batch).
- Unplayable videos are hidden with a recorded reason; videos that come back are restored. Titles removed by a person (takedowns) are never restored automatically.
- One film per YouTube video (unique index), so the same upload cannot be added twice.
- Instagram reels have no free status API and are checked by hand.

## Consequences
The catalogue stays clean without manual checks, well inside the free API quota. Needs the `YOUTUBE_API_KEY` Worker secret.
