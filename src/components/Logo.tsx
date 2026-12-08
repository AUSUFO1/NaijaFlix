// Animated logo: a gold film-frame icon with a play mark, then the NAIJAFLIX wordmark bent on a gentle arc.
// Pure SVG + CSS (no JS, no images). Motion is switched off for people who ask for reduced motion.
export default function Logo({ width = 172 }: { width?: number }) {
  return (
    <a href="/" className="logo" aria-label="Naijaflix home">
      <svg viewBox="0 0 250 54" width={width} height={(width * 54) / 250} role="img" aria-hidden="true">
        <defs>
          <path id="logo-arc" d="M58 30 Q152 46 246 30" fill="none" />
        </defs>
        <g className="logo-icon">
          <rect className="logo-frame" x="4" y="7" width="40" height="40" rx="10" pathLength="1" />
          <path className="logo-play" d="M19 18.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 19 18.5Z" />
        </g>
        <text className="logo-text" fontSize="34" fontWeight="800" textLength="186" lengthAdjust="spacing">
          <textPath href="#logo-arc">NAIJAFLIX</textPath>
        </text>
      </svg>
    </a>
  );
}
