import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

/**
 * Next.js blocks dev-only assets (including the HMR connection) from origins
 * other than localhost by default. Include this machine's non-internal IPv4
 * addresses so devices on the local network can use the dev server.
 */
function getLocalDevOrigins(): string[] {
  const origins = new Set<string>();
  if (process.env.ALLOWED_DEV_ORIGINS) {
    for (const origin of process.env.ALLOWED_DEV_ORIGINS.split(",")) {
      const trimmed = origin.trim();
      if (trimmed) {
        origins.add(trimmed);
      }
    }
  }
  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses ?? []) {
      if (!address.internal && address.family === "IPv4") {
        origins.add(address.address);
      }
    }
  }
  return [...origins];
}

const nextConfig: NextConfig = {
  allowedDevOrigins: getLocalDevOrigins(),
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
