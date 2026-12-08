import type { Movie } from "@/lib/placeholder";
import MovieCard from "./MovieCard";

export default function Row({ title, movies }: { title: string; movies: Movie[] }) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <section className="section" aria-labelledby={id}>
      <h2 id={id} className="h2">{title}</h2>
      {/* tabIndex lets keyboard users scroll the row with the arrow keys */}
      <div className="rail" tabIndex={0} role="region" aria-label={`${title}, scroll sideways`}>
        {movies.map((m) => <MovieCard key={m.slug} movie={m} />)}
      </div>
    </section>
  );
}
