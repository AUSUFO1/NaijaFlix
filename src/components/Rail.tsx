"use client";

import { useEffect, useRef, useState } from "react";

// Sideways row with round slide arrows (shown on devices with a mouse; touch users swipe).
// Arrows hide at the start and end of the row.
export default function Rail({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, []);

  const slide = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: "smooth" });

  return (
    <div className="rail-wrap">
      {!edge.start && <button className="rail-arrow rail-prev" aria-label="Scroll left" onClick={() => slide(-1)}>‹</button>}
      <div ref={ref} className="rail" tabIndex={0} role="region" aria-label={`${label}, scroll sideways`}>{children}</div>
      {!edge.end && <button className="rail-arrow rail-next" aria-label="Scroll right" onClick={() => slide(1)}>›</button>}
    </div>
  );
}
