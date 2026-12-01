import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Serve images straight from their CDNs (Printful, Shopify, Sanity) and
    // /public instead of through Vercel's Image Optimization, whose plan quota
    // ran out and started answering every uncached image with 402 Payment
    // Required, which broke product photos across the site.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "files.cdn.printful.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "static.cdn.printful.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
