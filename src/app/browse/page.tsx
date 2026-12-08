import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MovieCard from "@/components/MovieCard";
import { searchFilms, listGenres, listDecades, toCard, type Filters } from "@/lib/catalog";

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = await searchParams;
  const what = p.q ? `Search: ${p.q}` : p.actor ?? p.genre ?? (p.decade ? `The ${p.decade}` : "All films");
  return { title: `${what} | Naijaflix`, robots: p.q ? { index: false } : undefined };
}

export default async function Browse({ searchParams }: Props) {
  const p = await searchParams;
  const f: Filters = { q: p.q?.trim().slice(0, 80) || undefined, genre: p.genre, actor: p.actor, decade: p.decade };
  const [films, genres, decades] = await Promise.all([searchFilms(f), listGenres(), listDecades()]);
  const heading = f.q ? `Results for “${f.q}”` : f.actor ?? f.genre ?? (f.decade ? `The ${f.decade}` : "All films");
  const active = (k: keyof Filters, v?: string) => (f[k] === v ? "chip chip-on" : "chip");

  return (
    <>
      <Header />
      <main className="browse">
        <p className="eyebrow gold">Browse</p>
        <h1 className="movie-title">{heading}</h1>
        <p className="muted">{films.length} {films.length === 1 ? "film" : "films"}</p>

        <nav className="chips browse-chips" aria-label="Filter">
          <a href="/browse" className={!f.genre && !f.decade && !f.actor && !f.q ? "chip chip-on" : "chip"}>All</a>
          {genres.map((g) => <a key={g.name} href={`/browse?genre=${encodeURIComponent(g.name)}`} className={active("genre", g.name)}>{g.name}</a>)}
          {decades.map((d) => <a key={d.label} href={`/browse?decade=${d.label}`} className={active("decade", d.label)}>{d.label}</a>)}
        </nav>

        {films.length > 0 ? (
          <div className="grid">{films.map((m) => <MovieCard key={m.slug} movie={toCard(m)} />)}</div>
        ) : (
          <div className="empty">
            <p>We don&apos;t have that one yet.</p>
            <a className="btn btn-gold" href={`/request${f.q ? `?title=${encodeURIComponent(f.q)}` : ""}`}>Request it</a>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
