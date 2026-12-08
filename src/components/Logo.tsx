// Wordmark bent along a gentle arc, in pure gold. Text on a path, so it stays sharp at any size.
export default function Logo({ width = 150 }: { width?: number }) {
  return (
    <a href="/" className="logo" aria-label="Naijaflix home">
      <svg viewBox="0 0 220 50" width={width} height={(width * 50) / 220} role="img" aria-hidden="true">
        <defs>
          <path id="logo-arc" d="M6 31 Q110 47 214 31" fill="none" />
        </defs>
        <text className="logo-text" fontSize="35" fontWeight="800" textLength="206" lengthAdjust="spacing">
          <textPath href="#logo-arc">NAIJAFLIX</textPath>
        </text>
      </svg>
    </a>
  );
}
