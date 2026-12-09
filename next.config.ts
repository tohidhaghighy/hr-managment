import type { NextConfig } from "next";
import { PHASE_PRODUCTION_SERVER } from "next/constants";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const noIndex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

/** "https://careers.example.com/path" or "careers.example.com" → "careers.example.com" */
const hostOf = (value: string) =>
  value
    .trim()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, "")
    .replace(/\/.*$/, "");

/**
 * Hosts that may submit forms (Server Actions) to this app.
 *
 * Next.js rejects a form post whose `Origin` differs from the host it was
 * served on. Behind a reverse proxy that forwards its own host (for example
 * `localhost:3031`) instead of the public one, every submission would fail
 * with "Invalid Server Actions request". Listing the public host fixes that.
 *
 * Read when the server STARTS, from NEXT_PUBLIC_SITE_URL plus any extra hosts
 * in ALLOWED_ORIGINS (comma-separated, e.g. "careers.example.com,*.example.com").
 */
function allowedOrigins() {
  const values = [
    process.env.NEXT_PUBLIC_SITE_URL ?? "",
    ...(process.env.ALLOWED_ORIGINS ?? "").split(","),
  ];
  return [...new Set(values.map(hostOf).filter(Boolean))];
}

const isLocal = (host: string) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);

export default function config(phase: string): NextConfig {
  const origins = allowedOrigins();

  // Shown once in the server log, so a wrong or missing setting is obvious.
  if (phase === PHASE_PRODUCTION_SERVER) {
    const publicHosts = origins.filter((host) => !isLocal(host));
    console.log(
      `- Form submissions accepted from: ${publicHosts.join(", ") || "this server's own address only"}`,
    );
    if (publicHosts.length === 0) {
      console.warn(
        "- WARNING: NEXT_PUBLIC_SITE_URL is not set to a public address. Behind a reverse proxy, " +
          'login and application forms will fail with "Invalid Server Actions request". ' +
          'Set NEXT_PUBLIC_SITE_URL="https://your-domain" in .env.local, then rebuild and restart.',
      );
    }
  }

  return {
    cacheComponents: true,
    partialPrefetching: true,
    poweredByHeader: false,
    experimental: {
      serverActions: {
        // Résumé uploads go through a Server Action (5 MB file + form overhead).
        bodySizeLimit: "6mb",
        allowedOrigins: origins,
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
}
