import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Player from "@/components/Player";
import Share from "@/components/Share";
import AdSlot from "@/components/AdSlot";
import Reels from "@/components/Reels";
import { getFilm, listFilms, listReels, toReelItems, thumb, runtime } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

// Each movie gets its own title and preview picture, so WhatsApp and Google show it properly.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const film = await getFilm((await params).slug);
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
  const film = await getFilm((await params).slug);
  if (!film) notFound();
  const [more, clips] = await Promise.all([
    listFilms({ limit: 12 }).then((l) => l.filter((f) => f.slug !== film.slug)),
    listReels(12, film.id),
  ]);

  return (
    <>
      <Header />
      <main className="movie">
        {/* Ambient glow: the film's own picture, blurred and dimmed behind the player (display only, file untouched) */}
        <section className="watch">
          <div className="ambient" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb(film.youtubeId)} alt="" />
          </div>
          <div className="watch-inner">
            <Player id={film.youtubeId} title={film.title} />
          </div>
        </section>

        <div className="movie-grid">
          <section className="movie-info">
            <div className="movie-head">
              {film.poster && <img src={film.poster} alt={`${film.title} poster`} className="movie-poster" />}
              <div>
                <p className="eyebrow gold">Nollywood classic</p>
                <h1 className="movie-title">{film.title}</h1>
              </div>
            </div>
            <ul className="meta-chips" aria-label="Details">
              {film.year && <li className="chip-year">{film.year}</li>}
              {runtime(film.minutes) && <li>{runtime(film.minutes)}</li>}
              {film.genres.map((g) => <li key={g}>{g}</li>)}
              <li>Full movie</li>
              <li className="chip-free">Free</li>
            </ul>
            {film.description && <p className="movie-desc">{film.description}</p>}

            <Share title={film.title} />

            {film.cast.length > 0 && (
              <div className="cast">
                <h2 className="label">Cast</h2>
                <div className="cast-list">
                  {film.cast.map((c) => (
                    <a key={c} href={`/browse?actor=${encodeURIComponent(c)}`} className="cast-item">
                      <span className="cast-avatar">{c.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                      <span>{c}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Source credit on every movie page (ADR 0001) */}
            <div className="source">
              <span className="source-avatar" aria-hidden="true">{film.channel.charAt(0)}</span>
              <div className="source-text">
                <span className="label">Source channel</span>
                <a href={film.channelUrl} target="_blank" rel="noopener" className="source-name">{film.channel}</a>
              </div>
              <a href={`https://www.youtube.com/watch?v=${film.youtubeId}`} target="_blank" rel="noopener" className="btn source-btn">Watch on YouTube</a>
            </div>
            <div className="source-actions">
              {/* Viewers can point us to a better or more official upload of this film */}
              <a href={`/suggest-source?movie=${film.slug}`} className="report report-strong">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></svg>
                Suggest a better source
              </a>
              <a href={`/takedown?movie=${film.slug}`} className="report">Report or request removal</a>
            </div>

            {clips.length > 0 && (
              <section className="clips" aria-labelledby="clips">
                <h2 id="clips" className="label">Clips from this film</h2>
                <Reels reels={toReelItems(clips)} title="Clips from this film" />
              </section>
            )}
          </section>

          <aside className="up-next" aria-labelledby="up-next">
            <h2 id="up-next" className="label">Up next</h2>
            {more.map((f) => (
              <a key={f.slug} href={`/movie/${f.slug}`} className="next-item">
                <span className="next-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb(f.youtubeId)} alt="" loading="lazy" decoding="async" />
                </span>
                <span className="next-text">
                  <span className="next-title">{f.title}</span>
                  <span className="next-ch">{f.channel}</span>
                </span>
              </a>
            ))}
            <AdSlot id="sidebar" />
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
