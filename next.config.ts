import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1"],
  redirects: async () => [{ source: "/resume", destination: "/about", permanent: true }],
};

export default nextConfig;
