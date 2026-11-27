import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [{
      source: "/api/referral/:path*",
      headers: [{ key: "Cache-Control", value: "private, no-store" }],
    }];
  },
  async redirects() {
    return [
      ...["code", "error", "error_code"].map(key => ({
        source: "/", destination: "/api/referral/session/google/callback", permanent: false,
        has: [{ type: "cookie" as const, key: "noxsov_partner_oauth_return", value: "1" }, { type: "query" as const, key }],
      })),
      {
        source: "/security",
        destination: "/categories/security",
        permanent: true,
      },
      {
        source: "/finance",
        destination: "/categories/finance",
        permanent: true,
      },
      {
        source: "/it-solutions",
        destination: "/categories/it-solutions",
        permanent: true,
      },
      {
        source: "/rakshak",
        destination: "/products/kryptik",
        permanent: true,
      },
      {
        source: "/hi-events",
        destination: "/products/noxsov-events",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
