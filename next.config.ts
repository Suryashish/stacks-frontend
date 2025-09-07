import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

    typescript: {
    ignoreBuildErrors: true, // 👈 disables type-checking errors
  },
    eslint: {
    ignoreDuringBuilds: true, // 👈 disables linting errors
  },
};

export default nextConfig;
