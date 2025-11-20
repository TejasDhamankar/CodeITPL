import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,

  // ⬇️ Add this block
  typescript: {
    ignoreBuildErrors: true,
  },

  // ⬇️ (optional) also ignore ESLint errors
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
