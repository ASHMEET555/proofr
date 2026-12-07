import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel lambdas do not include ./data/*.csv unless traced. Auto-seed reads them at runtime.
  outputFileTracingIncludes: {
    "/*": [
      "./data/startups.csv",
      "./data/founders.csv",
      "./data/sources.csv",
      "./data/samples/**/*",
      "./src/lib/db/schema.sql",
    ],
  },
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
