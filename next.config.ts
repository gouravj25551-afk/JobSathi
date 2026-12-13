import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Cache Components / Partial Prerendering (Next 16's newest rendering
  // model) are turned off: OpenNext's Cloudflare adapter — our deploy
  // target — explicitly warns they're "not fully supported on Cloudflare
  // yet". Safer to run the stable rendering model everywhere than have
  // dev/prod behave differently on an experimental feature we don't need.
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
