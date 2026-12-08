"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Rail from "./Rail";
import { PlayIcon } from "./Icons";

export type ReelItem = {
  id: number; src: string; thumb?: string; platform: string; creator: string; creatorUrl: string;
  caption?: string; movie?: { slug: string; title: string };
};

const platformName = (p: string) => (p === "youtube" ? "YouTube Shorts" : p === "instagram" ? "Instagram" : "TikTok");

// Reels row + full-screen vertical player that stays on Naijaflix (ADR 0008: embed only, always credited).
// Swipe up/down, arrow keys or the buttons move between reels. Only the open reel's player is loaded.
export default function Reels({ reels, title = "Reels" }: { reels: ReelItem[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const touch = useRef<number | null>(null);

  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : Math.min(reels.length - 1, Math.max(0, i + d)))), [reels.length]);

  useEffect(() => {
    if (open === null) return;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") go(1);
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") go(-1);
    };
    addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); };
  }, [open, go]);

  const r = open === null ? null : reels[open];

  return (
    <>
      <Rail label={title}>
        {reels.map((x, i) => (
          <button key={x.id} type="button" className="reel" onClick={() => setOpen(i)} aria-label={`Play ${x.caption ?? "reel"} by ${x.creator}`}>
            {x.thumb ? <img src={x.thumb} alt="" loading="lazy" className="reel-img" /> : <span className="reel-ig" aria-hidden="true">IG</span>}
            <span className="reel-play"><PlayIcon size={22} /></span>
            <span className="reel-credit">{x.creator}<small>{platformName(x.platform)}</small></span>
          </button>
        ))}
      </Rail>

      {r && createPortal(
        <div
          className="rv" role="dialog" aria-modal="true" aria-label={`Reel by ${r.creator}`}
          onTouchStart={(e) => { touch.current = e.touches[0].clientY; }}
          onTouchEnd={(e) => {
            if (touch.current === null) return;
            const dy = e.changedTouches[0].clientY - touch.current;
            if (Math.abs(dy) > 60) go(dy < 0 ? 1 : -1);
            touch.current = null;
          }}
        >
          <button className="rv-close" aria-label="Close" onClick={() => setOpen(null)}>×</button>
          <div className="rv-stage">
            <iframe key={r.id} src={r.src} title={r.caption ?? `Reel by ${r.creator}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            {/* Edge strips catch swipes over the video on phones (the video itself swallows touches). */}
            <span className="rv-swipe rv-swipe-l" /><span className="rv-swipe rv-swipe-r" />
          </div>
          <div className="rv-info">
            <a href={r.creatorUrl} target="_blank" rel="noopener" className="rv-credit">
              {r.creator} <small>on {platformName(r.platform)} ↗</small>
            </a>
            {r.caption && <p>{r.caption}</p>}
            {r.movie && <a href={`/movie/${r.movie.slug}`} className="btn btn-gold rv-movie">▶ Watch the full movie: {r.movie.title}</a>}
          </div>
          <div className="rv-nav">
            <button aria-label="Previous reel" disabled={open === 0} onClick={() => go(-1)}>↑</button>
            <span>{open! + 1} / {reels.length}</span>
            <button aria-label="Next reel" disabled={open === reels.length - 1} onClick={() => go(1)}>↓</button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
