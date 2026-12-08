"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, youtubeIdFrom } from "@/lib/catalog";
import { requireAdmin } from "@/lib/admin";

// Every admin action checks the admin first (see src/lib/admin.ts).
const s = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const n = (fd: FormData, k: string) => { const v = parseInt(s(fd, k, 10), 10); return Number.isFinite(v) ? v : null; };
const slugify = (t: string) => t.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
const list = (v: string) => [...new Set(v.split(",").map((x) => x.trim()).filter(Boolean))];

function done(path: string) {
  revalidatePath("/", "layout");
  redirect(path);
}

// Saves a film (new when no id). Genres and cast are comma-separated and created if new.
export async function saveFilm(fd: FormData) {
  await requireAdmin();
  const d = await db();
  const id = n(fd, "id");
  const title = s(fd, "title", 200);
  const yt = youtubeIdFrom(s(fd, "youtube", 300));
  if (!title || !yt) redirect(`/admin/films/${id ?? "new"}?error=${encodeURIComponent("Title and a valid YouTube link are needed.")}`);
  const used = await d.prepare("SELECT id, title FROM movies WHERE youtube_id = ?").bind(yt).first<{ id: number; title: string }>();
  if (used && used.id !== id) redirect(`/admin/films/${id ?? "new"}?error=${encodeURIComponent(`That YouTube video is already on the site as "${used.title}".`)}`);
  const fields = {
    title,
    year: n(fd, "year"),
    minutes: n(fd, "minutes"),
    description: s(fd, "description") || null,
    youtube_id: yt,
    channel_name: s(fd, "channel_name", 200),
    channel_url: s(fd, "channel_url", 300),
    poster: s(fd, "poster", 500) || null,
    featured: fd.get("featured") ? 1 : 0,
    status: ["active", "removed", "dead"].includes(s(fd, "status", 10)) ? s(fd, "status", 10) : "active",
  };
  let movieId = id;
  if (id) {
    await d.prepare(
      `UPDATE movies SET title=?, year=?, minutes=?, description=?, youtube_id=?, channel_name=?, channel_url=?, poster=?, featured=?, status=? WHERE id=?`,
    ).bind(...Object.values(fields), id).run();
  } else {
    let slug = slugify(`${title}${fields.year ? `-${fields.year}` : ""}`) || `film-${Date.now()}`;
    if (await d.prepare("SELECT 1 FROM movies WHERE slug = ?").bind(slug).first()) slug = `${slug}-${Date.now().toString(36)}`;
    const r = await d.prepare(
      `INSERT INTO movies (slug, title, year, minutes, description, youtube_id, channel_name, channel_url, poster, featured, status) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    ).bind(slug, ...Object.values(fields)).run();
    movieId = r.meta.last_row_id;
  }

  const genres = list(s(fd, "genres"));
  const cast = list(s(fd, "cast"));
  const stmts = [
    d.prepare("DELETE FROM movie_genres WHERE movie_id = ?").bind(movieId),
    d.prepare("DELETE FROM movie_actors WHERE movie_id = ?").bind(movieId),
    ...genres.map((g) => d.prepare("INSERT OR IGNORE INTO genres (name) VALUES (?)").bind(g)),
    ...genres.map((g) => d.prepare("INSERT OR IGNORE INTO movie_genres (movie_id, genre_id) SELECT ?, id FROM genres WHERE name = ?").bind(movieId, g)),
    ...cast.map((a) => d.prepare("INSERT OR IGNORE INTO actors (name, slug) VALUES (?, ?)").bind(a, slugify(a))),
    ...cast.map((a, i) => d.prepare("INSERT OR IGNORE INTO movie_actors (movie_id, actor_id, position) SELECT ?, id, ? FROM actors WHERE name = ?").bind(movieId, i, a)),
  ];
  await d.batch(stmts);
  done("/admin/films?saved=1");
}

export async function setFilmStatus(fd: FormData) {
  await requireAdmin();
  const status = s(fd, "status", 10);
  if (!["active", "removed", "dead"].includes(status)) return;
  await (await db()).prepare("UPDATE movies SET status = ? WHERE id = ?").bind(status, n(fd, "id")).run();
  done(s(fd, "back", 200) || "/admin/films");
}

// Inbox: mark a request, suggestion or takedown with a status.
const INBOX: Record<string, string[]> = {
  requests: ["new", "added", "rejected"],
  source_suggestions: ["new", "accepted", "rejected"],
  takedowns: ["new", "removed", "rejected"],
};
export async function setInboxStatus(fd: FormData) {
  await requireAdmin();
  const table = s(fd, "table", 40);
  const status = s(fd, "status", 20);
  if (!INBOX[table]?.includes(status)) return;
  await (await db()).prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).bind(status, n(fd, "id")).run();
  done("/admin/inbox");
}

// Accept a better source: switch the film to the suggested video.
export async function acceptSource(fd: FormData) {
  await requireAdmin();
  const d = await db();
  const row = await d.prepare("SELECT movie_id, youtube_url FROM source_suggestions WHERE id = ?").bind(n(fd, "id")).first<{ movie_id: number; youtube_url: string }>();
  const yt = row && youtubeIdFrom(row.youtube_url);
  if (row && yt) {
    await d.batch([
      d.prepare("UPDATE movies SET youtube_id = ?, status = 'active' WHERE id = ?").bind(yt, row.movie_id),
      d.prepare("UPDATE source_suggestions SET status = 'accepted' WHERE id = ?").bind(n(fd, "id")),
    ]);
  }
  done("/admin/inbox");
}

// Takedown: hide the film and close the request in one step.
export async function removeForTakedown(fd: FormData) {
  await requireAdmin();
  const d = await db();
  const id = n(fd, "id");
  await d.batch([
    d.prepare("UPDATE movies SET status = 'removed' WHERE id = (SELECT movie_id FROM takedowns WHERE id = ?)").bind(id),
    d.prepare("UPDATE takedowns SET status = 'removed' WHERE id = ?").bind(id),
  ]);
  done("/admin/inbox");
}

// Reels: add (goes live at once, the admin is the reviewer) and change status.
export async function saveReel(fd: FormData) {
  await requireAdmin();
  const platform = s(fd, "platform", 20);
  const url = s(fd, "embed_url", 500);
  if (!["youtube", "instagram", "tiktok"].includes(platform) || !/^https:\/\//.test(url)) redirect("/admin/reels?error=1");
  await (await db()).prepare(
    "INSERT OR IGNORE INTO reels (platform, embed_url, creator_handle, creator_url, caption, movie_id, status) VALUES (?,?,?,?,?,?, 'active')",
  ).bind(platform, url, s(fd, "creator", 100), s(fd, "creator_url", 300), s(fd, "caption", 300) || null, n(fd, "movie_id")).run();
  done("/admin/reels");
}

export async function setReelStatus(fd: FormData) {
  await requireAdmin();
  const status = s(fd, "status", 10);
  if (!["pending", "active", "removed"].includes(status)) return;
  await (await db()).prepare("UPDATE reels SET status = ? WHERE id = ?").bind(status, n(fd, "id")).run();
  done("/admin/reels");
}

export async function setSetting(fd: FormData) {
  await requireAdmin();
  const key = s(fd, "key", 40);
  if (!["ads_live"].includes(key)) return;
  await (await db()).prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(key, s(fd, "value", 10)).run();
  done("/admin");
}
