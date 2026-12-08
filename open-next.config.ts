import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// First draft: no incremental cache yet. Add an R2 cache later if we need ISR/data caching.
export default defineCloudflareConfig();
