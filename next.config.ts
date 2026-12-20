import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: import.meta.dirname },
  images: { qualities: [75, 85] },
  poweredByHeader: false,
};

export default config;
