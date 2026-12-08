import { NextResponse } from "next/server";
import { db, searchFilms, listGenres, listFilms, thumb } from "@/lib/catalog";

// Quick search for the search panel. Returns films, matching actors and genres.
// When nothing matches exactly, it tries each word on its own, then falls back to popular picks.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 80) ?? "";
  const pick = (f: Awaited<ReturnType<typeof listFilms>>[number]) => ({ slug: f.slug, title: f.title, year: f.year, img: f.poster ?? thumb(f.youtubeId, "mqdefault"), cast: f.cast.slice(0, 2).join(", ") });

  if (!q) {
    const [genres, latest] = await Promise.all([listGenres(), listFilms({ limit: 6 })]);
    return NextResponse.json({ q, exact: true, films: latest.map(pick), actors: [], genres: genres.map((g) => g.name) });
  }

  const d = await db();
  let films = await searchFilms({ q }, 8);
  let exact = films.length > 0;
  if (!exact) {
    const words = q.split(/\s+/).filter((w) => w.length >= 3);
    const seen = new Set<string>();
    for (const w of words) for (const f of await searchFilms({ q: w }, 8)) if (!seen.has(f.slug)) { seen.add(f.slug); films.push(f); }
    films = films.slice(0, 8);
  }
  const actors = (await d.prepare(`SELECT name FROM actors WHERE name LIKE ? ORDER BY name LIMIT 5`).bind(`%${q}%`).all<{ name: string }>()).results.map((a) => a.name);
  const genres = (await listGenres()).map((g) => g.name).filter((g) => g.toLowerCase().includes(q.toLowerCase()));
  if (!films.length) films = await listFilms({ limit: 6 });
  exact = exact || actors.length > 0 || genres.length > 0;

  return NextResponse.json({ q, exact, films: films.map(pick), actors, genres }, { headers: { "cache-control": "public, max-age=60" } });
}
