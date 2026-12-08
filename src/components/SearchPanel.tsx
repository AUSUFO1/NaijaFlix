"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SearchIcon } from "./Icons";

type Hit = { slug: string; title: string; year?: number; img: string; cast: string };
type Result = { q: string; exact: boolean; films: Hit[]; actors: string[]; genres: string[] };
const RECENT = "nf-recent";

// Tapping search opens a full panel: recent searches, categories, live results as you type,
// and a helpful "not found" state with close matches and a request button.
// Without JavaScript the plain form still submits to /browse.
export default function SearchPanel() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setRecent(JSON.parse(localStorage.getItem(RECENT) ?? "[]"));
    input.current?.focus();
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", esc); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const ctl = new AbortController();
    setLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal })
        .then((r) => r.json() as Promise<Result>).then((r) => { setRes(r); setLoading(false); }).catch(() => {});
    }, q ? 200 : 0);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q, open]);

  const remember = (term: string) => {
    const t = term.trim();
    if (!t) return;
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 6);
    localStorage.setItem(RECENT, JSON.stringify(next));
  };
  const go = (url: string, term = q) => { remember(term); location.href = url; };
  const typed = q.trim().length > 0;

  return (
    <>
      <form action="/browse" className="search" role="search" onSubmit={(e) => { e.preventDefault(); setOpen(true); }}>
        <SearchIcon />
        <input name="q" type="search" placeholder="Search a movie or actor" aria-label="Search a movie or actor" readOnly onFocus={() => setOpen(true)} onClick={() => setOpen(true)} />
      </form>

      {open && createPortal(
        <div className="sp" role="dialog" aria-modal="true" aria-label="Search">
          <form className="sp-bar" onSubmit={(e) => { e.preventDefault(); if (typed) go(`/browse?q=${encodeURIComponent(q.trim())}`); }}>
            <SearchIcon />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} type="search" enterKeyHint="search" placeholder="Search a movie or actor" aria-label="Search a movie or actor" autoComplete="off" />
            {typed && <button type="button" className="sp-clear" aria-label="Clear" onClick={() => { setQ(""); input.current?.focus(); }}>×</button>}
            <button type="button" className="sp-cancel" onClick={() => setOpen(false)}>Cancel</button>
          </form>

          <div className="sp-body">
            {!typed && recent.length > 0 && (
              <section>
                <div className="sp-h"><h3>Recent</h3><button className="linkish" onClick={() => { localStorage.removeItem(RECENT); setRecent([]); }}>Clear</button></div>
                <div className="sp-chips">{recent.map((r) => <button key={r} className="chip" onClick={() => setQ(r)}>{r}</button>)}</div>
              </section>
            )}

            {res && res.genres.length > 0 && (
              <section>
                <h3>{typed ? "Categories" : "Browse categories"}</h3>
                <div className="sp-chips">{res.genres.map((g) => <a key={g} className="chip" href={`/browse?genre=${encodeURIComponent(g)}`} onClick={() => remember(g)}>{g}</a>)}</div>
              </section>
            )}

            {typed && res && res.actors.length > 0 && (
              <section>
                <h3>Actors</h3>
                <div className="sp-chips">{res.actors.map((a) => <a key={a} className="chip" href={`/browse?actor=${encodeURIComponent(a)}`} onClick={() => remember(a)}>{a}</a>)}</div>
              </section>
            )}

            {typed && res && !res.exact && !loading && (
              <div className="sp-miss">
                <p><b>No match for “{q.trim()}”.</b> Check the spelling, try an actor&apos;s name, or ask us to find it.</p>
                <button className="btn btn-gold" onClick={() => go(`/request?title=${encodeURIComponent(q.trim())}`)}>Request “{q.trim()}”</button>
              </div>
            )}

            {res && res.films.length > 0 && (
              <section>
                <h3>{!typed ? "New on Naijaflix" : res.exact ? "Films" : "You might like"}</h3>
                <ul className="sp-list">
                  {res.films.map((f) => (
                    <li key={f.slug}>
                      <a href={`/movie/${f.slug}`} onClick={() => remember(typed ? q : f.title)}>
                        <img src={f.img} alt="" loading="lazy" />
                        <span><b>{f.title}</b><small>{[f.year, f.cast].filter(Boolean).join(" · ")}</small></span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {typed && res?.exact && (
              <a className="sp-all" href={`/browse?q=${encodeURIComponent(q.trim())}`} onClick={() => remember(q)}>See all results for “{q.trim()}” ›</a>
            )}
            {loading && !res && <p className="muted">Searching…</p>}
          </div>
        </div>
      , document.body)}
    </>
  );
}
