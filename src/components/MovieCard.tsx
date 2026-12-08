import type { Card as Movie } from "@/lib/catalog";

// Clean poster card: picture on top, title strip underneath (like app-style catalogues).
// When no poster exists yet, a designed placeholder with the title is shown.
export default function MovieCard({ movie }: { movie: Movie }) {
  return (
    <a href={`/movie/${movie.slug}`} className="card" style={{ ["--h" as string]: movie.hue }}>
      <span className="poster">
        {movie.poster && <img src={movie.poster} alt="" loading="lazy" decoding="async" className="poster-img" />}
        {movie.year && <span className="card-year">{movie.year}</span>}
      </span>
      <span className="card-cap">{movie.title}</span>
    </a>
  );
}
