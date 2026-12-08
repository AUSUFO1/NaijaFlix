"use client";

import { useState } from "react";
import { PlayIcon } from "./Icons";

// Click-to-load YouTube player (ADR 0005): only a thumbnail until the viewer taps Play,
// so no YouTube code loads on a slow connection unless they want the film.
// Official embed (privacy-enhanced domain), branding untouched (ADR 0001).
export default function Player({ id, title }: { id: string; title: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="player">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={`${title} (YouTube)`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" className="player-facade" onClick={() => setOn(true)} aria-label={`Play ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="eager" decoding="async" />
          <span className="player-play"><PlayIcon size={30} /></span>
        </button>
      )}
    </div>
  );
}
