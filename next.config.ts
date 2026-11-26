import type { NextConfig } from "next";

const nestApiUrl = (process.env.NEST_API_URL ?? "http://localhost:3001").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${nestApiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
