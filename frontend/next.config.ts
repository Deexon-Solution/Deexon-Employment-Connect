import type { NextConfig } from "next";

/**
 * When set (on the live site), the website forwards `/v1/...` calls to the API server.
 * The browser then talks to one address, so sign-in cookies stay first-party.
 */
const apiProxyTarget = process.env.API_PROXY_URL?.replace(/\/$/, "");

/** Standard browser protections sent with every page. */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    if (!apiProxyTarget) {
      return [];
    }
    return [{ source: "/v1/:path*", destination: `${apiProxyTarget}/v1/:path*` }];
  },
};

export default nextConfig;
