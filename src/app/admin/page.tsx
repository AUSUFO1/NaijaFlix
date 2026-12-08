import { db, getSetting } from "@/lib/catalog";
import { setSetting } from "./actions";

export default async function AdminHome() {
  const d = await db();
  const c = await d.prepare(`SELECT
    (SELECT count(*) FROM movies WHERE status='active') films,
    (SELECT count(*) FROM movies WHERE status<>'active') hidden,
    (SELECT count(*) FROM requests WHERE status='new') requests,
    (SELECT count(*) FROM source_suggestions WHERE status='new') sources,
    (SELECT count(*) FROM takedowns WHERE status='new') takedowns,
    (SELECT count(*) FROM reels WHERE status='active') reels`).first<Record<string, number>>();
  const ads = (await getSetting("ads_live")) === "1";

  const tiles = [
    { label: "Live films", n: c?.films, href: "/admin/films" },
    { label: "Hidden films", n: c?.hidden, href: "/admin/films?status=removed" },
    { label: "New takedowns", n: c?.takedowns, href: "/admin/inbox", alert: true },
    { label: "New source tips", n: c?.sources, href: "/admin/inbox" },
    { label: "New requests", n: c?.requests, href: "/admin/inbox" },
    { label: "Live reels", n: c?.reels, href: "/admin/reels" },
  ];

  return (
    <>
      <h1 className="admin-h1">Overview</h1>
      <div className="admin-tiles">
        {tiles.map((t) => (
          <a key={t.label} href={t.href} className={`admin-tile${t.alert && t.n ? " admin-alert" : ""}`}>
            <strong>{t.n ?? 0}</strong><span>{t.label}</span>
          </a>
        ))}
      </div>

      <section className="admin-card">
        <h2>Site switches</h2>
        <form action={setSetting} className="admin-row">
          <input type="hidden" name="key" value="ads_live" />
          <input type="hidden" name="value" value={ads ? "0" : "1"} />
          <span>Ads are <b>{ads ? "ON" : "OFF"}</b>. When off, no ad space shows anywhere.</span>
          <button className="btn btn-ghost">{ads ? "Turn ads off" : "Turn ads on"}</button>
        </form>
      </section>

      <a href="/admin/films/new" className="btn btn-gold">+ Add a film</a>
    </>
  );
}
