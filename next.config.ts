import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const noIndex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

/**
 * Hosts that may submit forms (Server Actions) to this app.
 *
 * Next.js rejects a form post whose `Origin` differs from the host it was
 * served on. Behind a reverse proxy that forwards its own host (for example
 * `localhost:3031`) instead of the public one, every submission would fail
 * with "Invalid Server Actions request". Listing the public host fixes that.
 *
 * Taken from NEXT_PUBLIC_SITE_URL, plus any extra hosts in ALLOWED_ORIGINS
 * (comma-separated, e.g. "careers.example.com,*.example.com").
 */
function allowedOrigins() {
  const hosts = new Set<string>();
  try {
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      hosts.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).host);
    }
  } catch {
    // An invalid URL is reported where it is used; ignore it here.
  }
  for (const host of (process.env.ALLOWED_ORIGINS ?? "").split(",")) {
    if (host.trim()) hosts.add(host.trim());
  }
  return [...hosts];
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Résumé uploads go through a Server Action (5 MB file + form overhead).
      bodySizeLimit: "6mb",
      allowedOrigins: allowedOrigins(),
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The admin area and private endpoints must never be indexed.
      { source: "/admin/:path*", headers: noIndex },
      { source: "/api/:path*", headers: noIndex },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
