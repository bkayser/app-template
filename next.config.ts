import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Portability: `next build` also emits .next/standalone, a self-contained Node server that
  // the Dockerfile copies. Vercel ignores it, so the same build works on both.
  output: "standalone",
  // The Playwright server builds into its own folder so it can run beside `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
