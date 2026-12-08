import { notFound } from "next/navigation";
import { db } from "@/lib/catalog";
import { saveFilm } from "../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> };
type M = { id: number; title: string; year: number | null; minutes: number | null; description: string | null; youtube_id: string; channel_name: string; channel_url: string; poster: string | null; featured: number; status: string; genres: string | null; cast: string | null };

// One form for adding ("new") and editing a film.
export default async function EditFilm({ params, searchParams }: Props) {
  const { id } = await params;
  const { error } = await searchParams;
  let m: M | null = null;
  if (id !== "new") {
    m = await (await db()).prepare(`SELECT m.*,
      (SELECT group_concat(g.name, ', ') FROM movie_genres mg JOIN genres g ON g.id = mg.genre_id WHERE mg.movie_id = m.id) genres,
      (SELECT group_concat(name, ', ') FROM (SELECT a.name FROM movie_actors ma JOIN actors a ON a.id = ma.actor_id WHERE ma.movie_id = m.id ORDER BY ma.position)) cast
      FROM movies m WHERE m.id = ?`).bind(Number(id)).first<M>();
    if (!m) notFound();
  }

  return (
    <>
      <h1 className="admin-h1">{m ? `Edit: ${m.title}` : "Add a film"}</h1>
      {error && <p className="form-err">{error}</p>}
      <form action={saveFilm} className="admin-form">
        {m && <input type="hidden" name="id" value={m.id} />}
        <label className="field"><span>Title</span><input name="title" required defaultValue={m?.title} /></label>
        <label className="field"><span>YouTube link</span><input name="youtube" required placeholder="https://www.youtube.com/watch?v=…" defaultValue={m ? `https://www.youtube.com/watch?v=${m.youtube_id}` : ""} /></label>
        <div className="admin-2">
          <label className="field"><span>Channel name</span><input name="channel_name" required defaultValue={m?.channel_name} /></label>
          <label className="field"><span>Channel link</span><input name="channel_url" required placeholder="https://www.youtube.com/@…" defaultValue={m?.channel_url} /></label>
        </div>
        <div className="admin-2">
          <label className="field"><span>Year</span><input name="year" inputMode="numeric" defaultValue={m?.year ?? ""} /></label>
          <label className="field"><span>Minutes</span><input name="minutes" inputMode="numeric" defaultValue={m?.minutes ?? ""} /></label>
        </div>
        <label className="field"><span>Genres <small>(comma separated)</small></span><input name="genres" placeholder="Comedy, Family" defaultValue={m?.genres ?? ""} /></label>
        <label className="field"><span>Cast <small>(comma separated, main actor first)</small></span><input name="cast" defaultValue={m?.cast ?? ""} /></label>
        <label className="field"><span>Description</span><textarea name="description" rows={4} defaultValue={m?.description ?? ""} /></label>
        <label className="field"><span>Poster image link <small>(only if we have the right to use it)</small></span><input name="poster" defaultValue={m?.poster ?? ""} /></label>
        <div className="admin-2">
          <label className="field"><span>Status</span>
            <select name="status" defaultValue={m?.status ?? "active"}>
              <option value="active">Live</option><option value="removed">Removed</option><option value="dead">Dead link</option>
            </select>
          </label>
          <label className="radio"><input type="checkbox" name="featured" defaultChecked={!!m?.featured} /> Featured</label>
        </div>
        <div className="admin-row">
          <button className="btn btn-gold">Save film</button>
          <a href="/admin/films" className="btn btn-ghost">Cancel</a>
        </div>
      </form>
    </>
  );
}
