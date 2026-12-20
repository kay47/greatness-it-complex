import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // No `search` here: picture addresses end in ?v=, which lib/content.ts adds.
  images: { qualities: [75, 85], localPatterns: [{ pathname: "/media/**" }] },
  // The order route checks names and prices against these files.
  outputFileTracingIncludes: { "/api/orders": ["./content/**/*.json"] },
  poweredByHeader: false,
};

export default config;
