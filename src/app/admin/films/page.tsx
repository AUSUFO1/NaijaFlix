import { db } from "@/lib/catalog";
import { setFilmStatus } from "../actions";

type Props = { searchParams: Promise<{ status?: string; q?: string; saved?: string }> };

export default async function AdminFilms({ searchParams }: Props) {
  const p = await searchParams;
  const status = ["active", "removed", "dead"].includes(p.status ?? "") ? p.status! : "active";
  const q = p.q?.trim() ?? "";
  const { results } = await (await db()).prepare(
    `SELECT id, slug, title, year, channel_name, featured, status FROM movies WHERE status = ? AND (? = '' OR title LIKE ?) ORDER BY created_at DESC, id DESC LIMIT 200`,
  ).bind(status, q, `%${q}%`).all<{ id: number; slug: string; title: string; year: number | null; channel_name: string; featured: number; status: string }>();

  return (
    <>
      <div className="admin-head">
        <h1 className="admin-h1">Films</h1>
        <a href="/admin/films/new" className="btn btn-gold">+ Add a film</a>
      </div>
      {p.saved && <p className="form-ok">Saved.</p>}
      <form className="admin-row" action="/admin/films">
        <input type="hidden" name="status" value={status} />
        <input name="q" defaultValue={q} placeholder="Find a film" aria-label="Find a film" />
        <button className="btn btn-ghost">Find</button>
      </form>
      <nav className="chips" aria-label="Status">
        {["active", "removed", "dead"].map((s) => (
          <a key={s} href={`/admin/films?status=${s}`} className={s === status ? "chip chip-on" : "chip"}>
            {s === "active" ? "Live" : s === "removed" ? "Removed" : "Dead link"}
          </a>
        ))}
      </nav>
      <table className="admin-table">
        <thead><tr><th>Film</th><th>Channel</th><th></th></tr></thead>
        <tbody>
          {results.map((m) => (
            <tr key={m.id}>
              <td><a href={`/admin/films/${m.id}`}><b>{m.title}</b></a> {m.year ?? ""} {m.featured ? <span className="tag">featured</span> : null}</td>
              <td className="muted">{m.channel_name}</td>
              <td className="admin-actions">
                <a href={`/movie/${m.slug}`} target="_blank" rel="noopener">View</a>
                <a href={`/admin/films/${m.id}`}>Edit</a>
                <form action={setFilmStatus}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="back" value={`/admin/films?status=${status}`} />
                  <input type="hidden" name="status" value={m.status === "active" ? "removed" : "active"} />
                  <button className="linkish">{m.status === "active" ? "Remove" : "Put back live"}</button>
                </form>
              </td>
            </tr>
          ))}
          {!results.length && <tr><td colSpan={3} className="muted">No films here.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
