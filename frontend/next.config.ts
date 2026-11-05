import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Uploaded logos are served from the S3-compatible bucket
    remotePatterns: [{ protocol: "https", hostname: "t3.storageapi.dev" }],
  },
};

export default nextConfig;
