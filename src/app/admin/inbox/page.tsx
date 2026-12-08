import { db } from "@/lib/catalog";
import { setInboxStatus, acceptSource, removeForTakedown } from "../actions";

function Mark({ table, id, status, label }: { table: string; id: number; status: string; label: string }) {
  return (
    <form action={setInboxStatus}>
      <input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={status} />
      <button className="linkish">{label}</button>
    </form>
  );
}

// Everything visitors send, newest first. Takedowns are on top because they are urgent.
export default async function Inbox() {
  const d = await db();
  const [takedowns, sources, requests] = await Promise.all([
    d.prepare(`SELECT t.id, t.name, t.email, t.role, t.details, t.created_at, m.title, m.slug FROM takedowns t LEFT JOIN movies m ON m.id = t.movie_id WHERE t.status = 'new' ORDER BY t.id DESC`).all<{ id: number; name: string; email: string; role: string; details: string; created_at: string; title: string | null; slug: string | null }>(),
    d.prepare(`SELECT s.id, s.youtube_url, s.reason, s.created_at, m.title, m.slug FROM source_suggestions s JOIN movies m ON m.id = s.movie_id WHERE s.status = 'new' ORDER BY s.id DESC`).all<{ id: number; youtube_url: string; reason: string | null; created_at: string; title: string; slug: string }>(),
    d.prepare(`SELECT id, title, note, created_at FROM requests WHERE status = 'new' ORDER BY id DESC`).all<{ id: number; title: string; note: string | null; created_at: string }>(),
  ]);

  return (
    <>
      <h1 className="admin-h1">Inbox</h1>

      <section className="admin-card">
        <h2>Takedowns <span className="count">{takedowns.results.length}</span></h2>
        {takedowns.results.map((t) => (
          <article key={t.id} className="admin-item">
            <p><b>{t.title ?? "General"}</b> · {t.role} · {t.name} &lt;{t.email}&gt; · <span className="muted">{t.created_at}</span></p>
            <p className="admin-quote">{t.details}</p>
            <div className="admin-actions">
              {t.slug && <a href={`/movie/${t.slug}`} target="_blank" rel="noopener">View film</a>}
              {t.slug && <form action={removeForTakedown}><input type="hidden" name="id" value={t.id} /><button className="linkish danger">Remove film</button></form>}
              <Mark table="takedowns" id={t.id} status="rejected" label="Reject" />
            </div>
          </article>
        ))}
        {!takedowns.results.length && <p className="muted">Nothing new.</p>}
      </section>

      <section className="admin-card">
        <h2>Better source tips <span className="count">{sources.results.length}</span></h2>
        {sources.results.map((s) => (
          <article key={s.id} className="admin-item">
            <p><b>{s.title}</b> · <span className="muted">{s.created_at}</span></p>
            <p><a href={s.youtube_url} target="_blank" rel="noopener">{s.youtube_url}</a></p>
            {s.reason && <p className="admin-quote">{s.reason}</p>}
            <div className="admin-actions">
              <a href={`/movie/${s.slug}`} target="_blank" rel="noopener">Current page</a>
              <form action={acceptSource}><input type="hidden" name="id" value={s.id} /><button className="linkish">Use this link</button></form>
              <Mark table="source_suggestions" id={s.id} status="rejected" label="Reject" />
            </div>
          </article>
        ))}
        {!sources.results.length && <p className="muted">Nothing new.</p>}
      </section>

      <section className="admin-card">
        <h2>Movie requests <span className="count">{requests.results.length}</span></h2>
        {requests.results.map((r) => (
          <article key={r.id} className="admin-item">
            <p><b>{r.title}</b> · <span className="muted">{r.created_at}</span></p>
            {r.note && <p className="admin-quote">{r.note}</p>}
            <div className="admin-actions">
              <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(r.title + " nollywood full movie")}`} target="_blank" rel="noopener">Search YouTube</a>
              <a href="/admin/films/new">Add film</a>
              <Mark table="requests" id={r.id} status="added" label="Mark added" />
              <Mark table="requests" id={r.id} status="rejected" label="Reject" />
            </div>
          </article>
        ))}
        {!requests.results.length && <p className="muted">Nothing new.</p>}
      </section>
    </>
  );
}
