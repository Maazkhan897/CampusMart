import type { NextConfig } from "next";
import analyzer from "@next/bundle-analyzer";
const config: NextConfig = {
  distDir: process.env.ANALYZE === "true" ? ".next-analysis" : ".next",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { serverActions: { bodySizeLimit: "26mb" } },
  async redirects() {
    return [
      { source: "/shop/:id", destination: "/products/:id", permanent: true },
      {
        source: "/old-help/:path*",
        destination: "/help/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [{ source: "/s/:slug", destination: "/vendors/:slug" }];
  },
};
export default analyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
})(config);
