import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  redirects() {
    return [
      { source: "/belajar", destination: "/belajar/motor-matic", permanent: false },
      {
        // Alamat lama, dari saat motor yang dibahas baru satu.
        source: "/belajar/:system(rem-cakram|rem-tromol|cvt|mesin)/:part*",
        destination: "/belajar/motor-matic/:system/:part*",
        permanent: true,
      },
    ];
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
