import type { Card as Movie } from "@/lib/catalog";
import MovieCard from "./MovieCard";

export default function Row({ title, movies, href }: { title: string; movies: Movie[]; href?: string }) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <section className="section" aria-labelledby={id}>
      <div className="row-head">
        <h2 id={id} className="h2">{title}</h2>
        {href && <a href={href} className="more">More <span aria-hidden="true">›</span></a>}
      </div>
      {/* tabIndex lets keyboard users scroll the row with the arrow keys */}
      <div className="rail" tabIndex={0} role="region" aria-label={`${title}, scroll sideways`}>
        {movies.map((m) => <MovieCard key={m.slug} movie={m} />)}
      </div>
    </section>
  );
}
