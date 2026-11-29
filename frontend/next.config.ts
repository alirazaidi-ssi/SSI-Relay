import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Reduce stale webpack chunk errors when dev cache gets out of sync (common on Windows). */
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
