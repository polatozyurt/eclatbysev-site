import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Pages are prerendered at build time and served from Workers Assets; the
// admin and API routes are dynamic. No R2 bucket is needed.
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache });
