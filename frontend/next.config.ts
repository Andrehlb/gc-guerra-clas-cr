import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const staticConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default function nextConfig(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return staticConfig;

  const expressOrigin = process.env.EXPRESS_API_ORIGIN || "http://127.0.0.1:3000";
  return {
    ...staticConfig,
    output: undefined,
    async rewrites() {
      return [{
        source: "/war-members/:path*",
        destination: `${new URL(expressOrigin).origin}/war-members/:path*`,
      }];
    },
  };
}
