/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  async redirects() {
    // the tour list moved to /packages; individual tour pages keep their addresses
    return [{ source: "/sri-lanka-tour-packages", destination: "/packages", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};
// dev gets its own build folder so `next build` / `next start` can never overwrite a running dev server
export default function config(phase) {
  return { ...nextConfig, distDir: phase === "phase-development-server" ? ".next-dev" : ".next" };
}
