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

export const thumb = (id: string, size: "maxresdefault" | "hqdefault" = "hqdefault") => `https://i.ytimg.com/vi/${id}/${size}.jpg`;
export const runtime = (m?: number) => (m ? (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`) : undefined);

// Accepts youtube.com/watch?v=, youtu.be/, /shorts/, /embed/ links and returns the 11-character video id.
export function youtubeIdFrom(url: string) {
  const m = url.trim().match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

// Posters are shown straight from TMDB's image server (credited in the footer), never copied.
export function posterUrl(path: string | null | undefined, size: "w342" | "w500" = "w342") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : undefined;
}
