import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["10.84.234.197", 'de2c-102-89-68-38.ngrok-free.app'],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: resolve(dirname(fileURLToPath(import.meta.url)), "../.."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
