import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Row from "@/components/Row";
import AdSlot from "@/components/AdSlot";
import { PlayIcon } from "@/components/Icons";
import HeroCarousel from "@/components/HeroCarousel";
import { listFilms } from "@/lib/catalog";
import { trending, decades, reels, actors, chips } from "@/lib/placeholder";

export default async function Home() {
  const films = await listFilms({ featured: true, limit: 6 });
  return (
    <>
      <Header />

      <main>
        <HeroCarousel slides={films.map((f) => ({ id: f.youtubeId, slug: f.slug, title: f.title, meta: `Full movie · ${f.channel}` }))} />

        <nav className="chips" aria-label="Quick filters">
          {chips.map((c) => <a key={c} href={`/browse?filter=${encodeURIComponent(c)}`} className="chip">{c}</a>)}
        </nav>

        <Row title="Classics on Naijaflix" movies={films.map((f) => ({ slug: f.slug, title: f.title, year: f.year, hue: 30, poster: f.poster }))} href="/browse" />

        <Row title="Trending nostalgia" movies={trending} href="/browse?sort=trending" />
        <AdSlot id="home-1" />

        <section className="section" aria-labelledby="reels">
          <h2 id="reels" className="h2">Reels</h2>
          <div className="rail" tabIndex={0} role="region" aria-label="Reels, scroll sideways">
            {reels.map((r) => (
              <a key={r.creator} href="#" className="reel">
                <span className="reel-play"><PlayIcon size={22} /></span>
                <span className="reel-credit">{r.creator}<small>{r.platform}</small></span>
              </a>
            ))}
          </div>
        </section>

        {decades.map((d) => (
          <div key={d.label}>
            
            <Row title={d.label} movies={d.movies} href={`/browse?decade=${encodeURIComponent(d.label)}`} />
          </div>
        ))}

        <section className="section" aria-labelledby="actors">
          <h2 id="actors" className="h2">Browse by actor</h2>
          <div className="rail" tabIndex={0} role="region" aria-label="Actors, scroll sideways">
            {actors.map((a) => (
              <a key={a} href={`/browse?actor=${encodeURIComponent(a)}`} className="actor">
                <span className="avatar">{a.split(" ").map((w) => w[0]).join("")}</span>
                <span>{a}</span>
              </a>
            ))}
          </div>
        </section>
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
