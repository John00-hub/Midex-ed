import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1", "localhost", "*.e2b.app"],
  turbopack: { root: process.cwd() },
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "www.midexdigitalstudio.com.ng" }],
        destination: "https://midexdigitalstudio.com.ng/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

// Only needed under `next dev`; keeps Cloudflare bindings available locally
// without spinning up the workerd registry during `next build`.
if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}
