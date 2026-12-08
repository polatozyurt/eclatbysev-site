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

const nextConfig: NextConfig = {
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
