import type { NextConfig } from "next";

/** Kept by the browser, so that a second visit does not ask for it again. A changed file needs a new name. */
const KEEP = [{ key: "Cache-Control", value: "public, max-age=2592000" }];

const config: NextConfig = {
  poweredByHeader: false,
  // The free plan counts requests: the styles go with the page, and the scripts in a few larger files.
  experimental: { inlineCss: true, turbopackChunking: { minChunkSize: 60000, maxChunkCountPerGroup: 6, maxMergeChunkSize: 300000 } },
  headers: async () => ["/scenes/:file*", "/episode-1.mp4", "/icon.png", "/apple-icon.png", "/opengraph-image.jpg"].map((source) => ({ source, headers: KEEP })),
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
  // The local database is only for your own PC, so it stays out of the files that go to Vercel.
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingExcludes: { "/**": ["./node_modules/@electric-sql/**/*", "./.data/**/*"] },
};

export default config;
