import { db } from "@/lib/catalog";
import { saveReel, setReelStatus } from "../actions";

export default async function AdminReels({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const d = await db();
  const [reels, films] = await Promise.all([
    d.prepare(`SELECT r.id, r.platform, r.embed_url, r.creator_handle, r.status, m.title FROM reels r LEFT JOIN movies m ON m.id = r.movie_id ORDER BY r.id DESC LIMIT 200`).all<{ id: number; platform: string; embed_url: string; creator_handle: string; status: string; title: string | null }>(),
    d.prepare(`SELECT id, title FROM movies WHERE status = 'active' ORDER BY title`).all<{ id: number; title: string }>(),
  ]);

  return (
    <>
      <h1 className="admin-h1">Reels</h1>
      <section className="admin-card">
        <h2>Add a reel</h2>
        {error && <p className="form-err">Pick a platform and paste a full https link.</p>}
        <form action={saveReel} className="admin-form">
          <div className="admin-2">
            <label className="field"><span>Platform</span>
              <select name="platform"><option value="youtube">YouTube Shorts</option><option value="instagram">Instagram</option><option value="tiktok">TikTok</option></select>
            </label>
            <label className="field"><span>Link to the post</span><input name="embed_url" required placeholder="https://…" /></label>
          </div>
          <div className="admin-2">
            <label className="field"><span>Creator handle</span><input name="creator" required placeholder="@name" /></label>
            <label className="field"><span>Creator profile link</span><input name="creator_url" required placeholder="https://…" /></label>
          </div>
          <div className="admin-2">
            <label className="field"><span>From which film <small>(optional)</small></span>
              <select name="movie_id"><option value="">—</option>{films.results.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}</select>
            </label>
            <label className="field"><span>Caption <small>(optional)</small></span><input name="caption" /></label>
          </div>
          <button className="btn btn-gold">Add reel</button>
        </form>
      </section>

      <table className="admin-table">
        <thead><tr><th>Reel</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {reels.results.map((r) => (
            <tr key={r.id}>
              <td><a href={r.embed_url} target="_blank" rel="noopener"><b>{r.creator_handle}</b></a> · {r.platform}{r.title ? ` · ${r.title}` : ""}</td>
              <td>{r.status}</td>
              <td>
                <form action={setReelStatus}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value={r.status === "active" ? "removed" : "active"} />
                  <button className="linkish">{r.status === "active" ? "Remove" : "Make live"}</button>
                </form>
              </td>
            </tr>
          ))}
          {!reels.results.length && <tr><td colSpan={3} className="muted">No reels yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
