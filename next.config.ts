import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  // PDF-todistus lukee logon levyltä; varmistetaan, että se on mukana funktiossa.
  outputFileTracingIncludes: {
    "/api/todistus": ["./public/kesayrittajat-logo.png"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },
};

export default nextConfig;
