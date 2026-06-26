import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep drizzle-kit out of the server bundle. It dynamically imports optional
  // drivers (@libsql/client, etc.) behind runtime guards; bundling makes the
  // bundler try to statically resolve them and fail.
  serverExternalPackages: ['drizzle-kit'],
};

export default nextConfig;
