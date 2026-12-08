import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Poster images come from YouTube thumbnails or our own files.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
};

export default nextConfig;

// Lets `next dev` use the Cloudflare bindings (the local D1 database) from wrangler.jsonc.
initOpenNextCloudflareForDev();
