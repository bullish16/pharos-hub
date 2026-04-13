import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "static.pharosnetwork.xyz",
      },
    ],
  },
};

export default nextConfig;
