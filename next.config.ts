import createMDX from "@next/mdx";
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

// Compiles the markdown pages in src/content. Turbopack takes plugins by name, not as imports.
// remark-smartypants turns the straight quotes typed in the source into curly ones.
const withMDX = createMDX({ options: { remarkPlugins: ["remark-smartypants"] } });

export default withMDX(nextConfig);
