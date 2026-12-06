import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the live site's URLs: /necklaces/, /nl/kettingen/
  trailingSlash: true,
  images: { formats: ["image/avif", "image/webp"] },
  // The local dev database loads its WebAssembly from node_modules at runtime.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
