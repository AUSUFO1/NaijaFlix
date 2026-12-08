// Collects candidate full Nollywood films from YouTube with the official Data API v3.
// Usage: node scripts/collect-films.mjs            -> writes data/candidates.json for review
// Needs YOUTUBE_API_KEY in .env.local. The key is never printed.
// Keeps only videos that are public, embeddable, not region-blocked, and at least 60 minutes long.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]),
);
const KEY = env.YOUTUBE_API_KEY;
if (!KEY) { console.error("YOUTUBE_API_KEY is missing from .env.local"); process.exit(1); }

// Channels that upload full classic Nollywood films (edit freely). Handles without the @.
const CHANNELS = (process.env.CHANNELS ?? "purenollypremiumtv,NollywoodPictures,nollygreatmovies,theflickonline,yummynollywoodmovies,NollywoodClassicMovies,OldNollywoodMoviesTV,nollywoodmovies2,igbokwenu,MovieFrenzy").split(",");
// Searches for older films (each costs 100 of the 10,000 free daily units).
const SEARCHES = process.env.SEARCHES === "none" ? [] : [
  "old nollywood movie full", "classic nollywood movie full movie", "nollywood 2000s movie full",
  "osuofia full movie", "aki and pawpaw full movie", "nkem owoh full movie", "sam loco efe full movie",
  "patience ozokwor old movie", "pete edochie old movie", "genevieve nnaji old movie full",
  "ramsey nouah old movie full", "omotola old movie full", "rita dominic old movie", "kanayo o kanayo old movie",
  "zack orji old movie", "liz benson old movie", "chiwetalu agu old movie", "john okafor mr ibu old movie",
  "olu jacobs old movie", "nollywood epic old movie full",
];
const PER_CHANNEL = Number(process.env.PER_CHANNEL ?? 150);

let units = 0;
async function yt(path, params, cost = 1) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, String(v));
  const r = await fetch(url);
  units += cost;
  if (!r.ok) throw new Error(`${path} ${r.status} ${(await r.text()).slice(0, 200).replace(KEY, "***")}`);
  return r.json();
}

const ids = new Set();
for (const handle of CHANNELS) {
  try {
    // "id:UC…" = channel id, otherwise a handle without the @.
    const by = handle.startsWith("id:") ? { id: handle.slice(3) } : { forHandle: `@${handle}` };
    const ch = (await yt("channels", { part: "contentDetails,snippet", ...by })).items?.[0];
    if (!ch) { console.log(`channel not found: @${handle}`); continue; }
    let page, got = 0;
    do {
      const pl = await yt("playlistItems", { part: "contentDetails", playlistId: ch.contentDetails.relatedPlaylists.uploads, maxResults: 50, ...(page ? { pageToken: page } : {}) });
      for (const it of pl.items ?? []) { ids.add(it.contentDetails.videoId); got++; }
      page = pl.nextPageToken;
    } while (page && got < PER_CHANNEL);
    console.log(`@${handle}: ${got} uploads (${ch.snippet.title})`);
  } catch (e) { console.log(`@${handle}: ${e.message}`); }
}
for (const q of SEARCHES) {
  try {
    const s = await yt("search", { part: "id", q, type: "video", videoDuration: "long", videoEmbeddable: "true", maxResults: 50, regionCode: "NG" }, 100);
    for (const it of s.items ?? []) ids.add(it.id.videoId);
    console.log(`search "${q}": ${s.items?.length ?? 0}`);
  } catch (e) { console.log(`search "${q}": ${e.message}`); }
}

const iso = (d) => { const m = d.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) ?? []; return (+(m[1] ?? 0)) * 60 + (+(m[2] ?? 0)) + Math.round((+(m[3] ?? 0)) / 60); };
const BAD = /trailer|teaser|episode|\bep\.?\s?\d|season\s?\d|part\s?(2|3|4|ii|iii|two|three)\b|\b(2|3|4)\s*-\s*\d{4}|behind the scenes|interview|reaction|review|music video|prank|vlog|skit|comedy skit|series/i;
const out = [];
const list = [...ids];
for (let i = 0; i < list.length; i += 50) {
  const v = await yt("videos", { part: "snippet,contentDetails,status,statistics", id: list.slice(i, i + 50).join(",") });
  for (const x of v.items ?? []) {
    const minutes = iso(x.contentDetails.duration);
    const blocked = x.contentDetails.regionRestriction?.blocked ?? [];
    const allowed = x.contentDetails.regionRestriction?.allowed;
    if (!x.status.embeddable || x.status.privacyStatus !== "public") continue;
    if (blocked.includes("NG") || (allowed && !allowed.includes("NG"))) continue;
    if (minutes < 60 || BAD.test(x.snippet.title)) continue;
    out.push({
      youtube_id: x.id, title: x.snippet.title, minutes, views: +(x.statistics.viewCount ?? 0),
      channel_name: x.snippet.channelTitle, channel_id: x.snippet.channelId, published: x.snippet.publishedAt.slice(0, 10),
      tags: (x.snippet.tags ?? []).slice(0, 15), description: (x.snippet.description ?? "").slice(0, 600),
    });
  }
}
// Merge with earlier runs so nothing found before is lost.
if (existsSync("data/candidates.json")) {
  const seen = new Set(out.map((x) => x.youtube_id));
  for (const x of JSON.parse(readFileSync("data/candidates.json", "utf8"))) if (!seen.has(x.youtube_id)) out.push(x);
}
out.sort((a, b) => b.views - a.views);
mkdirSync("data", { recursive: true });
writeFileSync("data/candidates.json", JSON.stringify(out, null, 1));
console.log(`\n${ids.size} videos checked, ${out.length} candidates kept -> data/candidates.json (about ${units} API units used)`);
