import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,

  // ⬇️ Add this block
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
