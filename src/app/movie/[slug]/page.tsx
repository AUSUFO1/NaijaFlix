import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Player from "@/components/Player";
import Share from "@/components/Share";
import AdSlot from "@/components/AdSlot";
import { films, getFilm, thumb } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return films.map((f) => ({ slug: f.slug }));
}

// Each movie gets its own title and preview picture, so WhatsApp and Google show it properly.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const film = getFilm((await params).slug);
  if (!film) return { title: "Movie not found" };
  const desc = film.description ?? `Watch ${film.title}, a classic Nollywood film, free on Naijaflix. Plays from ${film.channel} on YouTube.`;
  return {
    title: `${film.title} | Naijaflix`,
    description: desc,
    openGraph: { title: film.title, description: desc, type: "video.movie", images: [{ url: thumb(film.youtubeId), width: 480, height: 360 }] },
    twitter: { card: "summary_large_image", title: film.title, description: desc, images: [thumb(film.youtubeId)] },
  };
}

export default async function MoviePage({ params }: Props) {
  const film = getFilm((await params).slug);
  if (!film) notFound();
  const more = films.filter((f) => f.slug !== film.slug);

  return (
    <>
      <Header />
      <main className="movie">
        <Player id={film.youtubeId} title={film.title} />
        <AdSlot id="below-player" />

        <section className="movie-info">
          <h1 className="movie-title">{film.title}</h1>
          <p className="movie-meta">
            {film.year && <span className="year">{film.year}</span>}
            {film.genres.join(" · ") || "Nollywood classic"}
          </p>
          {film.cast.length > 0 && (
            <p className="movie-cast">
              <span className="muted">Starring </span>
              {film.cast.map((c, i) => (
                <span key={c}>{i > 0 && ", "}<a href={`/browse?actor=${encodeURIComponent(c)}`}>{c}</a></span>
              ))}
            </p>
          )}
          {film.description && <p className="movie-desc">{film.description}</p>}

          <Share title={film.title} />

          {/* Source credit on every movie page (ADR 0001) */}
          <div className="credit">
            <p>
              Plays from <a href={film.channelUrl} target="_blank" rel="noopener">{film.channel}</a> on YouTube.
            </p>
            <p className="credit-links">
              <a href={`https://www.youtube.com/watch?v=${film.youtubeId}`} target="_blank" rel="noopener">Watch on YouTube ›</a>
              <a href={`/takedown?movie=${film.slug}`}>Report or request removal</a>
            </p>
          </div>
        </section>

        {more.length > 0 && (
          <section className="section" aria-labelledby="more-like">
            <h2 id="more-like" className="h2">More like this</h2>
            <div className="rail" tabIndex={0} role="region" aria-label="More like this, scroll sideways">
              {more.map((f) => (
                <a key={f.slug} href={`/movie/${f.slug}`} className="card card-wide">
                  <span className="poster poster-wide">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumb(f.youtubeId)} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="card-cap">{f.title}</span>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
