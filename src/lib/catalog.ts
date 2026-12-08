import { getCloudflareContext } from "@opennextjs/cloudflare";

// Catalog reads from the D1 database (ADR 0003). Only active films are ever shown.
export type Film = {
  id: number;
  slug: string;
  title: string;
  youtubeId: string;
  channel: string;
  channelUrl: string;
  year?: number;
  minutes?: number;
  genres: string[];
  cast: string[];
  description?: string;
  poster?: string;
};

type Row = {
  id: number; slug: string; title: string; year: number | null; minutes: number | null; description: string | null;
  youtube_id: string; channel_name: string; channel_url: string; poster: string | null; cast_list: string | null; genre_list: string | null;
};

export async function db() {
  return (await getCloudflareContext({ async: true })).env.DB;
}

const SELECT = `
  SELECT m.id, m.slug, m.title, m.year, m.minutes, m.description, m.youtube_id, m.channel_name, m.channel_url, m.poster,
    (SELECT group_concat(name, '|') FROM (SELECT a.name FROM movie_actors ma JOIN actors a ON a.id = ma.actor_id WHERE ma.movie_id = m.id ORDER BY ma.position)) AS cast_list,
    (SELECT group_concat(g.name, '|') FROM movie_genres mg JOIN genres g ON g.id = mg.genre_id WHERE mg.movie_id = m.id) AS genre_list
  FROM movies m WHERE m.status = 'active'`;

const toFilm = (r: Row): Film => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  youtubeId: r.youtube_id,
  channel: r.channel_name,
  channelUrl: r.channel_url,
  year: r.year ?? undefined,
  minutes: r.minutes ?? undefined,
  description: r.description ?? undefined,
  poster: posterUrl(r.poster),
  cast: r.cast_list ? r.cast_list.split("|") : [],
  genres: r.genre_list ? r.genre_list.split("|") : [],
});

export async function listFilms(opts: { featured?: boolean; limit?: number } = {}) {
  const sql = `${SELECT}${opts.featured ? " AND m.featured = 1" : ""} ORDER BY m.created_at DESC, m.id LIMIT ?`;
  const { results } = await (await db()).prepare(sql).bind(opts.limit ?? 50).all<Row>();
  return results.map(toFilm);
}

export async function getFilm(slug: string) {
  const row = await (await db()).prepare(`${SELECT} AND m.slug = ?`).bind(slug).first<Row>();
  return row ? toFilm(row) : undefined;
}

export const thumb = (id: string, size: "maxresdefault" | "hqdefault" | "mqdefault" = "hqdefault") => `https://i.ytimg.com/vi/${id}/${size}.jpg`;
export const runtime = (m?: number) => (m ? (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`) : undefined);

// Accepts youtube.com/watch?v=, youtu.be/, /shorts/, /embed/ links and returns the 11-character video id.
export function youtubeIdFrom(url: string) {
  const m = url.trim().match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

// Poster: a full image URL we have the right to show (licensed, from the rights holder, or our own).
export function posterUrl(path: string | null | undefined) {
  return path ?? undefined;
}

// ---- Browse, search and home sections. Everything comes from D1, nothing is hard-coded. ----
export type Filters = { q?: string; genre?: string; actor?: string; decade?: string };

export async function searchFilms(f: Filters, limit = 60) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (f.q) {
    where.push(`(m.title LIKE ? OR EXISTS (SELECT 1 FROM movie_actors ma JOIN actors a ON a.id = ma.actor_id WHERE ma.movie_id = m.id AND a.name LIKE ?))`);
    args.push(`%${f.q}%`, `%${f.q}%`);
  }
  if (f.genre) {
    where.push(`EXISTS (SELECT 1 FROM movie_genres mg JOIN genres g ON g.id = mg.genre_id WHERE mg.movie_id = m.id AND g.name = ?)`);
    args.push(f.genre);
  }
  if (f.actor) {
    where.push(`EXISTS (SELECT 1 FROM movie_actors ma JOIN actors a ON a.id = ma.actor_id WHERE ma.movie_id = m.id AND a.name = ?)`);
    args.push(f.actor);
  }
  const d = f.decade?.match(/^(\d{4})s$/);
  if (d) { where.push(`m.year BETWEEN ? AND ?`); args.push(+d[1], +d[1] + 9); }
  const sql = `${SELECT}${where.map((w) => ` AND ${w}`).join("")} ORDER BY m.year IS NULL, m.year DESC, m.title LIMIT ?`;
  const { results } = await (await db()).prepare(sql).bind(...args, limit).all<Row>();
  return results.map(toFilm);
}

// Genres and decades that actually have films, with counts, for chips and rows.
export async function listGenres() {
  const { results } = await (await db()).prepare(
    `SELECT g.name, count(*) AS n FROM genres g JOIN movie_genres mg ON mg.genre_id = g.id JOIN movies m ON m.id = mg.movie_id AND m.status = 'active' GROUP BY g.id ORDER BY n DESC, g.name`,
  ).all<{ name: string; n: number }>();
  return results;
}

export async function listDecades() {
  const { results } = await (await db()).prepare(
    `SELECT (year / 10) * 10 AS decade, count(*) AS n FROM movies WHERE status = 'active' AND year IS NOT NULL GROUP BY decade ORDER BY decade`,
  ).all<{ decade: number; n: number }>();
  return results.map((r) => ({ label: `${r.decade}s`, n: r.n }));
}

export async function listActors(limit = 20) {
  const { results } = await (await db()).prepare(
    `SELECT a.name, count(*) AS n FROM actors a JOIN movie_actors ma ON ma.actor_id = a.id JOIN movies m ON m.id = ma.movie_id AND m.status = 'active' GROUP BY a.id ORDER BY n DESC, a.name LIMIT ?`,
  ).bind(limit).all<{ name: string; n: number }>();
  return results;
}

export type Reel = { id: number; platform: string; embedUrl: string; creator: string; creatorUrl: string; caption?: string; movie?: { slug: string; title: string } };
export async function listReels(limit = 12, movieId?: number) {
  const { results } = await (await db()).prepare(
    `SELECT r.id, r.platform, r.embed_url, r.creator_handle, r.creator_url, r.caption, m.slug, m.title FROM reels r
     LEFT JOIN movies m ON m.id = r.movie_id AND m.status = 'active'
     WHERE r.status = 'active' ${movieId ? "AND r.movie_id = ?" : ""} ORDER BY r.created_at DESC, r.id LIMIT ?`,
  ).bind(...(movieId ? [movieId, limit] : [limit])).all<{ id: number; platform: string; embed_url: string; creator_handle: string; creator_url: string; caption: string | null; slug: string | null; title: string | null }>();
  return results.map((r): Reel => ({ id: r.id, platform: r.platform, embedUrl: r.embed_url, creator: r.creator_handle, creatorUrl: r.creator_url, caption: r.caption ?? undefined, movie: r.slug ? { slug: r.slug, title: r.title! } : undefined }));
}

// Where a reel plays inside our page (no trip to YouTube or Instagram).
export function reelEmbed(r: { platform: string; embedUrl: string }) {
  if (r.platform === "instagram") {
    const code = r.embedUrl.match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/)?.[1];
    return code ? { src: `https://www.instagram.com/reel/${code}/embed/`, thumb: undefined } : null;
  }
  const id = youtubeIdFrom(r.embedUrl);
  return id ? { src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${id}`, thumb: thumb(id, "hqdefault") } : null;
}

// Turns a film into the small card shape used by rows and grids.
export const toCard = (f: Film) => ({ slug: f.slug, title: f.title, year: f.year, hue: 20 + (f.id * 7) % 22, poster: f.poster ?? thumb(f.youtubeId, "mqdefault") });
export type Card = { slug: string; title: string; year?: number; hue: number; poster?: string };

// Site switches stored in D1 (migration 0002). Cached per request.
import { cache } from "react";
const allSettings = cache(async () => {
  const { results } = await (await db()).prepare("SELECT key, value FROM settings").all<{ key: string; value: string }>().catch(() => ({ results: [] as { key: string; value: string }[] }));
  return Object.fromEntries(results.map((r) => [r.key, r.value]));
});
export async function getSetting(key: string) {
  return (await allSettings())[key];
}

// Actor profile: film count, top genres and frequent co-stars (all from D1).
export async function actorProfile(name: string) {
  const d = await db();
  const a = await d.prepare(`SELECT a.id, a.name, count(m.id) AS n FROM actors a JOIN movie_actors ma ON ma.actor_id = a.id JOIN movies m ON m.id = ma.movie_id AND m.status = 'active' WHERE a.name = ? GROUP BY a.id`).bind(name).first<{ id: number; name: string; n: number }>();
  if (!a) return null;
  const [genres, costars] = await Promise.all([
    d.prepare(`SELECT g.name, count(*) AS n FROM movie_actors ma JOIN movies m ON m.id = ma.movie_id AND m.status = 'active' JOIN movie_genres mg ON mg.movie_id = m.id JOIN genres g ON g.id = mg.genre_id WHERE ma.actor_id = ? GROUP BY g.id ORDER BY n DESC LIMIT 4`).bind(a.id).all<{ name: string; n: number }>(),
    d.prepare(`SELECT o.name, count(*) AS n FROM movie_actors ma JOIN movie_actors mo ON mo.movie_id = ma.movie_id AND mo.actor_id <> ma.actor_id JOIN actors o ON o.id = mo.actor_id JOIN movies m ON m.id = ma.movie_id AND m.status = 'active' WHERE ma.actor_id = ? GROUP BY o.id ORDER BY n DESC, o.name LIMIT 8`).bind(a.id).all<{ name: string; n: number }>(),
  ]);
  return { name: a.name, films: a.n, genres: genres.results, costars: costars.results };
}

export const initials = (name: string) => name.split(/[\s.-]+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

// Reels ready for the client player: only ones we can embed.
export const toReelItems = (reels: Reel[]) => reels.flatMap((r) => {
  const e = reelEmbed(r);
  return e ? [{ id: r.id, src: e.src, thumb: e.thumb, platform: r.platform, creator: r.creator, creatorUrl: r.creatorUrl, caption: r.caption, movie: r.movie }] : [];
});
