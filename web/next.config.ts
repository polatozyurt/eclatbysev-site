import type { NextConfig } from "next";

// Pages of the old static site that moved. The legal pages (/terms, /privacy,
// /shipping-returns) kept their URLs, so they need no redirect.
// The old product pages were for products that no longer exist, so they go to
// the matching category instead.
const moved: [from: string, to: string][] = [
  ["/shop", "/#shop"],
  ["/about", "/#story"],
  ["/faq", "/"],
  ["/contact", "/"],
  ["/products/lumiere-stacking-ring", "/rings/"],
  ["/products/douceur-chain-necklace", "/necklaces/"],
  ["/products/petale-drop-earrings", "/earrings/"],
  ["/products/velours-bangle", "/"],
  ["/products/lumiere-douceur-set", "/"],
  ["/products", "/#shop"],
];

// Security headers. Next.js puts small inline scripts and styles into every page,
// so script-src/style-src allow 'unsafe-inline'; everything else is limited to our
// own origin. Mollie is reached by a normal redirect, not embedded.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const common = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

const nextConfig: NextConfig = {
  // No "X-Powered-By: Next.js" header, and no browser source maps in production.
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async headers() {
    return [
      { source: "/:path*", headers: process.env.NODE_ENV === "production" ? [...common, { key: "Content-Security-Policy", value: csp }] : common },
      // The dashboard and the APIs carry personal data: never cached, never indexed.
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  // Keep the live site's URLs: /necklaces/, /nl/kettingen/
  trailingSlash: true,
  images: { formats: ["image/avif", "image/webp"] },
  // The local dev database loads its WebAssembly from node_modules at runtime.
  serverExternalPackages: ["@electric-sql/pglite"],
  // With trailingSlash on, /shop is first sent to /shop/, which then matches here.
  async redirects() {
    return moved.flatMap(([from, to]) => [
      { source: `${from}/`, destination: to, permanent: true },
      { source: `${from}.html`, destination: to, permanent: true },
    ]);
  },
};

export default nextConfig;
