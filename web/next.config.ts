import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the live site's URLs: /necklaces/, /nl/kettingen/
  trailingSlash: true,
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
