import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
  },
};

export default nextConfig;
