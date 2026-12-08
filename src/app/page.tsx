import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Row from "@/components/Row";
import Rail from "@/components/Rail";
import AdSlot from "@/components/AdSlot";
import { PlayIcon } from "@/components/Icons";
import { listFilms, searchFilms, listGenres, listDecades, listActors, listReels, toCard, thumb, youtubeIdFrom, initials } from "@/lib/catalog";

// Read from D1 on each request (the database is not available at build time).
export const dynamic = "force-dynamic";

// Every section is built from the D1 database. A section with no films is simply not shown.
export default async function Home() {
  const [latest, genres, decades, actors, reels] = await Promise.all([
    listFilms({ limit: 8 }),
    listGenres(),
    listDecades(),
    listActors(12),
    listReels(8),
  ]);
  const genreRows = await Promise.all(genres.slice(0, 4).map(async (g) => ({ label: g.name, films: await searchFilms({ genre: g.name }, 8) })));
  const decadeRows = await Promise.all(decades.map(async (d) => ({ label: d.label, films: await searchFilms({ decade: d.label }, 8) })));

  return (
    <>
      <Header />

      <main>
        {latest.length > 0 && <Row title="New on Naijaflix" movies={latest.map(toCard)} href="/browse" />}

        {(genres.length > 0 || decades.length > 0) && (
          <nav className="chips" aria-label="Quick filters">
            {genres.map((g) => <a key={g.name} href={`/browse?genre=${encodeURIComponent(g.name)}`} className="chip">{g.name}</a>)}
            {decades.map((d) => <a key={d.label} href={`/browse?decade=${d.label}`} className="chip">{d.label}</a>)}
          </nav>
        )}

        <AdSlot id="home-1" />

        {reels.length > 0 && (
          <section className="section" aria-labelledby="reels">
            <h2 id="reels" className="h2">Reels</h2>
            <Rail label="Reels">
              {reels.map((r) => {
                const vid = youtubeIdFrom(r.embedUrl);
                return (
                  <a key={r.id} href={r.embedUrl} target="_blank" rel="noopener" className="reel" aria-label={`${r.caption ?? "Reel"} by ${r.creator}`}>
                    {vid && <img src={thumb(vid, "hqdefault")} alt="" loading="lazy" className="reel-img" />}
                    <span className="reel-play"><PlayIcon size={22} /></span>
                    <span className="reel-credit">{r.creator}<small>{r.platform === "youtube" ? "YouTube Shorts" : r.platform}</small></span>
                  </a>
                );
              })}
            </Rail>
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
            <div className="row-head"><h2 id="actors" className="h2">Browse by actor</h2><a href="/actors" className="more">More <span aria-hidden="true">›</span></a></div>
            <Rail label="Actors">
              {actors.map((a) => (
                <a key={a.name} href={`/browse?actor=${encodeURIComponent(a.name)}`} className="actor">
                  <span className="avatar">{initials(a.name)}</span>
                  <span>{a.name}</span>
                </a>
              ))}
            </Rail>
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
