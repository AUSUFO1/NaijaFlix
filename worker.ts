// Custom Worker entry: the Next.js site (built by OpenNext) plus a daily health check.
// The health check asks YouTube about every film and reel. Videos that were deleted, made private,
// had embedding turned off or got blocked in Nigeria are hidden automatically (status 'dead' /
// 'removed' with a reason). If one comes back, it is put live again. Needs the YOUTUBE_API_KEY secret.

// @ts-ignore built by `opennextjs-cloudflare build`
import { default as handler } from "./.open-next/worker.js";

type Env = { DB: D1Database; YOUTUBE_API_KEY?: string };
type Video = { id: string; status: { embeddable: boolean; privacyStatus: string }; contentDetails: { regionRestriction?: { blocked?: string[]; allowed?: string[] } } };

async function videoStatus(ids: string[], key: string) {
  const url = new URL("https://www.googleapis.com/youtube/v3/videos");
  url.searchParams.set("part", "status,contentDetails");
  url.searchParams.set("id", ids.join(","));
  url.searchParams.set("key", key);
  const r = await fetch(url);
  if (!r.ok) throw new Error(`YouTube ${r.status}`);
  const found = new Map(((await r.json()) as { items?: Video[] }).items?.map((v) => [v.id, v]) ?? []);
  return ids.map((id) => {
    const v = found.get(id);
    if (!v) return { id, reason: "deleted" };
    if (v.status.privacyStatus !== "public" && v.status.privacyStatus !== "unlisted") return { id, reason: "private" };
    if (!v.status.embeddable) return { id, reason: "embedding off" };
    const rr = v.contentDetails.regionRestriction;
    if (rr?.blocked?.includes("NG") || (rr?.allowed && !rr.allowed.includes("NG"))) return { id, reason: "blocked in Nigeria" };
    return { id, reason: null };
  });
}

const shortsId = (url: string) => url.match(/(?:shorts\/|v=|youtu\.be\/)([A-Za-z0-9_-]{11})/)?.[1];

export async function healthCheck(env: Env) {
  if (!env.YOUTUBE_API_KEY) return { skipped: "no YOUTUBE_API_KEY" };
  const now = new Date().toISOString();
  let dead = 0, revived = 0, checked = 0;

  // Films: live ones, plus ones the check itself hid earlier (never ones a person removed).
  const { results: films } = await env.DB.prepare(
    `SELECT id, youtube_id, status FROM movies WHERE status = 'active' OR (status = 'dead' AND dead_reason IS NOT NULL) ORDER BY checked_at IS NOT NULL, checked_at LIMIT 2000`,
  ).all<{ id: number; youtube_id: string; status: string }>();
  for (let i = 0; i < films.length; i += 50) {
    const batch = films.slice(i, i + 50);
    const res = await videoStatus(batch.map((f) => f.youtube_id), env.YOUTUBE_API_KEY);
    const stmts = batch.map((f, j) => {
      const reason = res[j].reason;
      if (reason && f.status === "active") dead++;
      if (!reason && f.status === "dead") revived++;
      return env.DB.prepare(`UPDATE movies SET status = ?, dead_reason = ?, checked_at = ? WHERE id = ?`).bind(reason ? "dead" : "active", reason, now, f.id);
    });
    await env.DB.batch(stmts);
    checked += batch.length;
  }

  // Reels (YouTube only; Instagram has no free status API, so those are checked by hand).
  const { results: reels } = await env.DB.prepare(`SELECT id, embed_url FROM reels WHERE status = 'active' AND platform = 'youtube'`).all<{ id: number; embed_url: string }>();
  const withIds = reels.map((r) => ({ ...r, vid: shortsId(r.embed_url) })).filter((r) => r.vid);
  for (let i = 0; i < withIds.length; i += 50) {
    const batch = withIds.slice(i, i + 50);
    const res = await videoStatus(batch.map((r) => r.vid!), env.YOUTUBE_API_KEY);
    await env.DB.batch(batch.map((r, j) => env.DB.prepare(`UPDATE reels SET status = ?, checked_at = ? WHERE id = ?`).bind(res[j].reason ? "removed" : "active", now, r.id)));
    dead += res.filter((x) => x.reason).length;
  }
  return { checked, reels: withIds.length, dead, revived };
}

export default {
  fetch: handler.fetch,
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(healthCheck(env).then((r) => console.log("health check", JSON.stringify(r))));
  },
};

// Durable Object classes OpenNext may need, passed through unchanged.
// @ts-ignore
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";
