import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: { root: existsSync(path.join(process.cwd(), "node_modules")) ? process.cwd() : path.resolve(process.cwd(), "..") },
};
export default nextConfig;
