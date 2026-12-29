import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

/** Keep tracing rooted on this app — a parent `D:\projects\package-lock.json` otherwise confuses Next. */
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: projectRoot,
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
