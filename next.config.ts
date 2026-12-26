import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1"],
  images: supabaseUrl
    ? {
        remotePatterns: [new URL("/storage/v1/object/public/media/**", supabaseUrl)],
        // Only for a Supabase that runs on this computer; Next.js otherwise refuses to fetch from it.
        dangerouslyAllowLocalIP: ["127.0.0.1", "localhost"].includes(new URL(supabaseUrl).hostname),
      }
    : undefined,
  redirects: async () => [{ source: "/resume", destination: "/about", permanent: true }],
};

export default nextConfig;
