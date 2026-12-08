import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MovieCard from "@/components/MovieCard";
import FilterSelect from "@/components/FilterSelect";
import { searchFilms, listGenres, listDecades, listFilms, actorProfile, initials, toCard, type Filters } from "@/lib/catalog";

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = await searchParams;
  const what = p.q ? `Search: ${p.q}` : p.actor ? `${p.actor} movies` : p.genre ?? (p.decade ? `The ${p.decade}` : "All films");
  return { title: `${what} | Naijaflix`, robots: p.q ? { index: false } : undefined };
}

export default async function Browse({ searchParams }: Props) {
  const p = await searchParams;
  const f: Filters = { q: p.q?.trim().slice(0, 80) || undefined, genre: p.genre, actor: p.actor, decade: p.decade };
  const [films, genres, decades, actor] = await Promise.all([
    searchFilms(f, 200), listGenres(), listDecades(), f.actor ? actorProfile(f.actor) : null,
  ]);
  const fallback = films.length ? [] : await listFilms({ limit: 12 });

  // Chip links keep the actor or search and swap only the genre/decade (tap again to clear).
  const link = (k: "genre" | "decade", v: string) => {
    const s = new URLSearchParams();
    if (f.q) s.set("q", f.q);
    if (f.actor) s.set("actor", f.actor);
    if (f[k] !== v) s.set(k, v);
    const qs = s.toString();
    return `/browse${qs ? `?${qs}` : ""}`;
  };
  const base = new URLSearchParams({ ...(f.q ? { q: f.q } : {}), ...(f.actor ? { actor: f.actor } : {}) }).toString();
  const filtered = f.genre ?? (f.decade ? `the ${f.decade}` : null);
  const heading = f.q ? `Results for “${f.q}”` : f.actor ? f.actor : f.genre ?? (f.decade ? `The ${f.decade}` : "All films");

  return (
    <>
      <Header />
      <main className="browse">
        {actor ? (
          <header className="actor-hero">
            <span className="actor-big" aria-hidden="true">{initials(actor.name)}</span>
            <div>
              <p className="eyebrow gold">Actor</p>
              <h1 className="movie-title">{actor.name}</h1>
              <p className="muted">
                {actor.films} {actor.films === 1 ? "film" : "films"} on Naijaflix
                {actor.genres.length > 0 && <> · mostly {actor.genres.slice(0, 2).map((g) => g.name).join(" and ")}</>}
              </p>
            </div>
          </header>
        ) : (
          <>
            <p className="eyebrow gold">Browse</p>
            <h1 className="movie-title">{heading}</h1>
          </>
        )}

        {actor && actor.costars.length > 0 && (
          <section className="costars">
            <h2 className="h3">Often seen with</h2>
            <div className="costar-list">
              {actor.costars.map((c) => (
                <a key={c.name} href={`/browse?actor=${encodeURIComponent(c.name)}`} className="costar">
                  <span className="avatar">{initials(c.name)}</span>
                  <span>{c.name}<small>{c.n} together</small></span>
                </a>
              ))}
            </div>
          </section>
        )}

        {actor ? (
          <div className="browse-tools">
            <FilterSelect
              label="Category"
              value={f.genre ? `/browse?${new URLSearchParams({ actor: actor.name, genre: f.genre })}` : `/browse?${base}`}
              options={[{ label: "All categories", href: `/browse?${base}` }, ...actor.genres.map((g) => ({ label: `${g.name} (${g.n})`, href: `/browse?${new URLSearchParams({ actor: actor.name, genre: g.name })}` }))]}
            />
          </div>
        ) : (
          <nav className="chips browse-chips" aria-label="Filter">
            <a href={`/browse${base ? `?${base}` : ""}`} className={!f.genre && !f.decade ? "chip chip-on" : "chip"}>All</a>
            {genres.map((g) => <a key={g.name} href={link("genre", g.name)} className={f.genre === g.name ? "chip chip-on" : "chip"}>{g.name}</a>)}
            {decades.map((d) => <a key={d.label} href={link("decade", d.label)} className={f.decade === d.label ? "chip chip-on" : "chip"}>{d.label}</a>)}
          </nav>
        )}
        <p className="muted browse-count">{films.length} {films.length === 1 ? "film" : "films"}{filtered && (f.actor || f.q) ? ` in ${filtered}` : ""}</p>

        {films.length > 0 ? (
          <div className="grid">{films.map((m) => <MovieCard key={m.slug} movie={toCard(m)} />)}</div>
        ) : (
          <>
            <div className="empty">
              <p><b>We don&apos;t have that one yet.</b> Check the spelling or ask us to find it.</p>
              <a className="btn btn-gold" href={`/request${f.q ? `?title=${encodeURIComponent(f.q)}` : ""}`}>Request it</a>
            </div>
            <h2 className="h3 browse-sub">You might like</h2>
            <div className="grid">{fallback.map((m) => <MovieCard key={m.slug} movie={toCard(m)} />)}</div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
