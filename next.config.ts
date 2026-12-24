import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
  // The local database is only for your own PC, so it stays out of the files that go to Vercel.
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingExcludes: { "/**": ["./node_modules/@electric-sql/**/*", "./.data/**/*"] },
};

export default config;
