import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { listActors, initials } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Nollywood actors | Naijaflix", description: "Browse classic Nollywood films by actor." };

// Every actor with at least one live film, most films first. Filter box narrows the list as you type.
export default async function Actors({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().toLowerCase();
  const actors = (await listActors(500))
    .filter((a) => !q || a.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
  // Group A to Z under letter headings.
  const groups = new Map<string, typeof actors>();
  for (const a of actors) { const k = a.name[0].toUpperCase(); groups.set(k, [...(groups.get(k) ?? []), a]); }
  return (
    <>
      <Header />
      <main className="browse">
        <p className="eyebrow gold">Browse</p>
        <h1 className="movie-title">Actors</h1>
        <form className="actor-search" action="/actors">
          <input name="q" defaultValue={q} type="search" placeholder="Find an actor" aria-label="Find an actor" />
        </form>
        {groups.size > 1 && (
          <nav className="az" aria-label="Jump to letter">
            {[...groups.keys()].map((k) => <a key={k} href={`#letter-${k}`}>{k}</a>)}
          </nav>
        )}
        {[...groups].map(([k, list]) => (
          <section key={k} id={`letter-${k}`} className="az-group">
            <h2 className="az-letter">{k}</h2>
            <div className="actor-grid">
              {list.map((a) => (
                <a key={a.name} href={`/browse?actor=${encodeURIComponent(a.name)}`} className="actor-tile">
                  <span className="avatar">{initials(a.name)}</span>
                  <b>{a.name}</b>
                  <small>{a.n} {a.n === 1 ? "film" : "films"}</small>
                </a>
              ))}
            </div>
          </section>
        ))}
        {!actors.length && <p className="muted actor-search">No actor matches “{q}”.</p>}
      </main>
      <Footer />
    </>
  );
}
