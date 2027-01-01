import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Site is static + one dynamic route handler, so the default in-memory
// incremental cache is enough. Add an R2 incremental cache only if ISR
// or "use cache" is introduced later.
export default defineCloudflareConfig();
