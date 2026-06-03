import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "statics.basalam.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "statics-bk0.basalam.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
