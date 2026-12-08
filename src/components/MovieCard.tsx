import type { Movie } from "@/lib/placeholder";

export default function MovieCard({ movie }: { movie: Movie }) {
  return (
    <a href={`/movie/${movie.slug}`} className="card" style={{ ["--h" as string]: movie.hue }}>
      <span className="card-year">{movie.year}</span>
      <span className="card-title">{movie.title}</span>
      <span className="card-genre">{movie.genre}</span>
    </a>
  );
}
