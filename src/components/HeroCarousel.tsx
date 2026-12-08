"use client";

import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "./Icons";

export type Slide = { id: string; slug: string; title: string; meta: string };

// Cinematic hero: full-bleed picture with a slow Ken Burns drift, crossfade, glass controls.
// Pictures are the official YouTube thumbnails of the films (embed-only, ADR 0001).
// YouTube answers 200 with a tiny grey picture (or 404) when a thumbnail size does not exist: step down to a size that does.
const SIZES = ["maxresdefault", "sddefault", "hqdefault"];
function stepDown(el: HTMLImageElement, id: string, bad: boolean) {
  const step = Number(el.dataset.step || 0);
  if (bad && step < SIZES.length - 1) {
    el.dataset.step = String(step + 1);
    el.src = `https://i.ytimg.com/vi/${id}/${SIZES[step + 1]}.jpg`;
  }
}

export default function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useRef(false);
  const touchX = useRef<number | null>(null);
  const n = slides.length;
  const root = useRef<HTMLElement>(null);

  // Pictures that finished loading before React woke up never ran onLoad: check them once now.
  useEffect(() => {
    root.current?.querySelectorAll<HTMLImageElement>(".slide img").forEach((img, k) => {
      if (img.complete) stepDown(img, slides[k].id, img.naturalWidth <= 200);
    });
  }, [slides]);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setInterval(() => {
      if (!reduce.current && !document.hidden) setI((x) => (x + 1) % n);
    }, 7000);
    return () => clearInterval(t);
  }, [paused, n]);

  const go = (d: number) => setI((x) => (x + d + n) % n);
  const cur = slides[i];

  return (
    <section
      ref={root}
      className="hero2"
      aria-roledescription="carousel"
      aria-label="Featured classics"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {slides.map((s, k) => (
        <div key={s.id} className={`slide kb${k % 3}${k === i ? " is-active" : ""}`} aria-hidden={k !== i}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${s.id}/maxresdefault.jpg`}
            alt=""
            loading={k === 0 ? "eager" : "lazy"}
            decoding="async"
            onLoad={(e) => stepDown(e.currentTarget, s.id, e.currentTarget.naturalWidth <= 200)}
            onError={(e) => stepDown(e.currentTarget, s.id, true)}
          />
        </div>
      ))}
      <div className="hero-scrim" />

      <button type="button" className="glass arrow arrow-l" onClick={() => go(-1)} aria-label="Previous">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
      </button>
      <button type="button" className="glass arrow arrow-r" onClick={() => go(1)} aria-label="Next">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
      </button>

      <div className="hero-copy" aria-live="polite">
        <p className="eyebrow">Featured classic</p>
        <h1>{cur.title}</h1>
        <p className="hero-meta">{cur.meta}</p>
        <div className="hero-actions">
          <a href={`/movie/${cur.slug}`} className="btn btn-gold"><PlayIcon /> Play</a>
          <a href={`/movie/${cur.slug}`} className="btn glass-btn">Details</a>
        </div>
        <div className="dots" role="tablist" aria-label="Choose slide">
          {slides.map((s, k) => (
            <button key={s.id} type="button" role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}`} className={k === i ? "dot on" : "dot"} onClick={() => setI(k)} />
          ))}
        </div>
      </div>
    </section>
  );
}
