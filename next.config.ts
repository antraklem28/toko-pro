import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/toko-pro",
  assetPrefix: "/toko-pro",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
