import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Poster images come from YouTube thumbnails or our own files.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
};

export default nextConfig;
