import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@sakhilink/ui", "@sakhilink/shared", "@sakhilink/auth"],
};

export default nextConfig;
