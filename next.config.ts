import type { NextConfig } from "next";

const basePathFromEnv = (process.env.NEXT_PUBLIC_BASE_PATH || "").trim();
const basePath = basePathFromEnv === "/" ? "" : basePathFromEnv.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: 'standalone',
  basePath: basePath || undefined,
};

export default nextConfig;
