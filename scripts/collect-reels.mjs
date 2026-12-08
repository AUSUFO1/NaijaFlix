// Collects classic Nollywood YouTube Shorts as reels (embed only, credited to the creator).
// Usage: node scripts/collect-reels.mjs [N] -> writes seed/0003_reels.sql
import { readFileSync, writeFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]),
);
const KEY = env.YOUTUBE_API_KEY;
if (!KEY) { console.error("YOUTUBE_API_KEY is missing from .env.local"); process.exit(1); }
const N = Number(process.argv[2] ?? 40);
const SEARCHES = [
  "old nollywood funny scene #shorts", "aki and pawpaw #shorts", "osuofia #shorts", "patience ozokwor #shorts",
  "nollywood throwback #shorts", "sam loco #shorts", "pete edochie #shorts", "mr ibu funny #shorts", "chiwetalu agu #shorts",
];

async function yt(path, params) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, String(v));
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

const ids = new Set();
for (const q of SEARCHES) {
  const s = await yt("search", { part: "id", q, type: "video", videoDuration: "short", videoEmbeddable: "true", maxResults: 25, regionCode: "NG" });
  for (const it of s.items ?? []) ids.add(it.id.videoId);
}
const secs = (d) => { const m = d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) ?? []; return (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + (+(m[3] ?? 0)); };
// Film scenes only: no news, tributes, deaths, gossip, dances or recreations.
const BAD = /prank|dance|dancing|ghana|kenya|reaction|skit by|ai generated|\bai\b|death|dead\b|died|mourn|rest in peace|\brip\b|tribute|biography|his son|children of|arriving|award|honou?red|recreated|celebrit|side chick|interview|live beyond|in tears|receives|what happened|wedding|birthday/i;
const reels = [];
const list = [...ids];
for (let i = 0; i < list.length; i += 50) {
  const v = await yt("videos", { part: "snippet,contentDetails,status,statistics", id: list.slice(i, i + 50).join(",") });
  for (const x of v.items ?? []) {
    const t = secs(x.contentDetails.duration);
    const rr = x.contentDetails.regionRestriction;
    if (!x.status.embeddable || x.status.privacyStatus !== "public" || t > 180 || t < 8) continue;
    if (rr?.blocked?.includes("NG") || (rr?.allowed && !rr.allowed.includes("NG")) || BAD.test(x.snippet.title)) continue;
    if (x.snippet.title.replace(/#\S+/g, "").trim().length < 6) continue;
    reels.push({ id: x.id, title: x.snippet.title, creator: x.snippet.channelTitle, channel: x.snippet.channelId, views: +(x.statistics.viewCount ?? 0) });
  }
}
reels.sort((a, b) => b.views - a.views);
// At most 3 reels per creator so the row is varied.
const per = {}, picks = [];
for (const r of reels) { if ((per[r.creator] = (per[r.creator] ?? 0) + 1) <= 3) picks.push(r); if (picks.length >= N) break; }

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const caption = (t) => t.replace(/#\S+/g, "").replace(/\s+/g, " ").trim().slice(0, 120);
writeFileSync("seed/0003_reels.sql", ["-- Reels: YouTube Shorts, embedded and credited (ADR 0008). Collected by scripts/collect-reels.mjs.",
  ...picks.map((r) => `INSERT OR IGNORE INTO reels (platform, embed_url, creator_handle, creator_url, caption, status) VALUES ('youtube', ${q(`https://www.youtube.com/shorts/${r.id}`)}, ${q(r.creator)}, ${q(`https://www.youtube.com/channel/${r.channel}`)}, ${q(caption(r.title))}, 'active');`),
].join("\n") + "\n");
for (const r of picks) console.log(`${r.views} | ${r.creator} | ${caption(r.title).slice(0, 80)}`);
console.log(`\n${picks.length} reels -> seed/0003_reels.sql`);
