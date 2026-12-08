import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Row from "@/components/Row";
import AdSlot from "@/components/AdSlot";
import { PlayIcon } from "@/components/Icons";
import HeroCarousel from "@/components/HeroCarousel";
import { listFilms, searchFilms, listGenres, listDecades, listActors, listReels, toCard } from "@/lib/catalog";

// Read from D1 on each request (the database is not available at build time).
export const dynamic = "force-dynamic";

// Every section is built from the D1 database. A section with no films is simply not shown.
export default async function Home() {
  const [featured, latest, genres, decades, actors, reels] = await Promise.all([
    listFilms({ featured: true, limit: 6 }),
    listFilms({ limit: 20 }),
    listGenres(),
    listDecades(),
    listActors(),
    listReels(),
  ]);
  const genreRows = await Promise.all(genres.slice(0, 4).map(async (g) => ({ label: g.name, films: await searchFilms({ genre: g.name }, 20) })));
  const decadeRows = await Promise.all(decades.map(async (d) => ({ label: d.label, films: await searchFilms({ decade: d.label }, 20) })));
  const hero = featured.length ? featured : latest.slice(0, 6);

  return (
    <>
      <Header />

      <main>
        {hero.length > 0 && (
          <HeroCarousel slides={hero.map((f) => ({ id: f.youtubeId, slug: f.slug, title: f.title, meta: `Full movie · ${f.channel}` }))} />
        )}

        {(genres.length > 0 || decades.length > 0) && (
          <nav className="chips" aria-label="Quick filters">
            {genres.map((g) => <a key={g.name} href={`/browse?genre=${encodeURIComponent(g.name)}`} className="chip">{g.name}</a>)}
            {decades.map((d) => <a key={d.label} href={`/browse?decade=${d.label}`} className="chip">{d.label}</a>)}
          </nav>
        )}

        {latest.length > 0 && <Row title="New on Naijaflix" movies={latest.map(toCard)} href="/browse" />}
        <AdSlot id="home-1" />

        {reels.length > 0 && (
          <section className="section" aria-labelledby="reels">
            <h2 id="reels" className="h2">Reels</h2>
            <div className="rail" tabIndex={0} role="region" aria-label="Reels, scroll sideways">
              {reels.map((r) => (
                <a key={r.id} href={r.creatorUrl} target="_blank" rel="noopener" className="reel">
                  <span className="reel-play"><PlayIcon size={22} /></span>
                  <span className="reel-credit">{r.creator}<small>{r.platform}</small></span>
                </a>
              ))}
            </div>
          </section>
        )}

        {genreRows.filter((g) => g.films.length).map((g) => (
          <Row key={g.label} title={g.label} movies={g.films.map(toCard)} href={`/browse?genre=${encodeURIComponent(g.label)}`} />
        ))}

        {decadeRows.filter((d) => d.films.length).map((d) => (
          <Row key={d.label} title={`The ${d.label}`} movies={d.films.map(toCard)} href={`/browse?decade=${d.label}`} />
        ))}

        {actors.length > 0 && (
          <section className="section" aria-labelledby="actors">
            <h2 id="actors" className="h2">Browse by actor</h2>
            <div className="rail" tabIndex={0} role="region" aria-label="Actors, scroll sideways">
              {actors.map((a) => (
                <a key={a.name} href={`/browse?actor=${encodeURIComponent(a.name)}`} className="actor">
                  <span className="avatar">{a.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                  <span>{a.name}</span>
                </a>
              ))}
            </div>
          </section>
        )}
        <AdSlot id="home-2" />

        <section className="section request" aria-labelledby="request">
          <h2 id="request" className="h2">Can&apos;t find a movie?</h2>
          <p className="muted">Tell us the name. No login needed.</p>
          <form className="request-form" action="/request">
            <input name="title" type="text" placeholder="Movie name" aria-label="Movie name" />
            <button type="submit" className="btn btn-gold">Request</button>
          </form>
        </section>
      </main>

      <Footer />
    </>
  );
}
