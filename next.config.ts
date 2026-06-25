import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // News thumbnails from GNews
      { protocol: "https", hostname: "*.gnews.io" },
      { protocol: "https", hostname: "gnews.io" },
      // Generic news image CDNs used by external news APIs
      { protocol: "https", hostname: "**.newsdata.io" },
      { protocol: "https", hostname: "**.googleusercontent.com" },
      { protocol: "https", hostname: "**.reuters.com" },
      { protocol: "https", hostname: "**.bloomberg.com" },
      { protocol: "https", hostname: "**.aljazeera.net" },
      // Allow any https image (safe broad fallback for news thumbnails)
      { protocol: "https", hostname: "**" },
    ],
  },
  reactStrictMode: true,
};

export default nextConfig;
