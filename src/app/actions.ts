"use server";

import { db, youtubeIdFrom } from "@/lib/catalog";

// Visitor forms (no login). Every submission is stored as 'new' for a person to review.
// A hidden "website" field catches simple spam bots: people never fill it in.
export type FormState = { ok: boolean; message: string; matches?: { title: string; href: string }[]; value?: string } | null;

// Films whose title looks like what the visitor typed (ignores case, spaces and punctuation).
async function similarFilms(title: string) {
  const key = title.toLowerCase().replace(/[^a-z0-9]+/g, "");
  if (key.length < 3) return [];
  const words = title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4).slice(0, 3);
  const { results } = await (await db()).prepare(
    `SELECT slug, title FROM movies WHERE status = 'active' AND (replace(replace(replace(lower(title),' ',''),'-',''),'''','') LIKE ? ${words.map(() => "OR lower(title) LIKE ?").join(" ")}) LIMIT 5`,
  ).bind(`%${key}%`, ...words.map((w) => `%${w}%`)).all<{ slug: string; title: string }>();
  return results.map((r) => ({ title: r.title, href: `/movie/${r.slug}` }));
}

const text = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? "").trim().slice(0, max);
const isBot = (fd: FormData) => text(fd, "website", 200) !== "";
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export async function submitRequest(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thank you." };
  const title = text(fd, "title", 200);
  const note = text(fd, "note", 1000);
  if (title.length < 2) return { ok: false, message: "Please type the name of the movie." };
  // Check the catalogue first, unless the visitor already said "none of these".
  if (text(fd, "force", 1) !== "1") {
    const matches = await similarFilms(title);
    if (matches.length) return { ok: true, message: "Good news, we may already have it:", matches, value: title };
  }
  await (await db()).prepare("INSERT INTO requests (title, note) VALUES (?, ?)").bind(title, note || null).run();
  return { ok: true, message: `Thank you. We will look for "${title}".` };
}

export async function submitSourceSuggestion(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thank you." };
  const slug = text(fd, "movie", 200);
  const url = text(fd, "url", 500);
  const reason = text(fd, "reason", 1000);
  if (!youtubeIdFrom(url)) return { ok: false, message: "Please paste a YouTube link, for example https://www.youtube.com/watch?v=…" };
  const d = await db();
  const movie = await d.prepare("SELECT id FROM movies WHERE slug = ?").bind(slug).first<{ id: number }>();
  if (!movie) return { ok: false, message: "We could not find that movie. Please go back to the movie page and try again." };
  const used = await d.prepare("SELECT id, slug, title FROM movies WHERE youtube_id = ?").bind(youtubeIdFrom(url)).first<{ id: number; slug: string; title: string }>();
  if (used?.id === movie.id) return { ok: false, message: "That is already the link we use for this film. If it does not play, tell us in the reason box with a different link." };
  if (used) return { ok: false, message: `That video is already on Naijaflix as "${used.title}".`, matches: [{ title: used.title, href: `/movie/${used.slug}` }] };
  await d.prepare("INSERT INTO source_suggestions (movie_id, youtube_url, reason) VALUES (?, ?, ?)").bind(movie.id, url, reason || null).run();
  return { ok: true, message: "Thank you. We will check this link before we change the source." };
}

export async function submitTakedown(_: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thank you." };
  const slug = text(fd, "movie", 200);
  const name = text(fd, "name", 200);
  const email = text(fd, "email", 200);
  const role = text(fd, "role", 20);
  const details = text(fd, "details", 3000);
  if (name.length < 2) return { ok: false, message: "Please add your name." };
  if (!emailOk(email)) return { ok: false, message: "Please add a working email address so we can reply." };
  if (!["owner", "agent", "viewer"].includes(role)) return { ok: false, message: "Please choose who you are." };
  if (details.length < 10) return { ok: false, message: "Please tell us a little more about the request." };
  const d = await db();
  const movie = slug ? await d.prepare("SELECT id FROM movies WHERE slug = ?").bind(slug).first<{ id: number }>() : null;
  await d.prepare("INSERT INTO takedowns (movie_id, name, email, role, details) VALUES (?, ?, ?, ?, ?)")
    .bind(movie?.id ?? null, name, email, role, details).run();
  return { ok: true, message: "Thank you. We have your request and will act on it quickly. If you own this film, it will be removed while we check." };
}
