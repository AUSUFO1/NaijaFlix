import { ImageResponse } from "next/og";

// iPhone home-screen icon (iOS does not use SVG icons). Same gold N on black as icon.svg.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B0B0B" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path d="M21 52V12h7l8.5 22.5V12H43v40h-7l-8.5-22.5V52z" fill="#F5C518" />
        </svg>
      </div>
    ),
    size,
  );
}
