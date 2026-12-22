import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/happy-christmas",
        destination: "/lp/happy-christmas/card.html",
      },
      {
        source: "/happy-christmas/",
        destination: "/lp/happy-christmas/card.html",
      },
    ];
  },
};

export default nextConfig;
