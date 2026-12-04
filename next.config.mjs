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
    return [
      // images moved into public/images/<folder>/; keeps old links and cached pages working
      { source: "/Tourist_Places/:file", destination: "/images/tours/:file", permanent: true },
      { source: "/art/:file", destination: "/images/decor/:file", permanent: true },
      { source: "/:file(logo\.jpg|logo-full\.png|logo-center\.png)", destination: "/images/brand/:file", permanent: true },
      { source: "/:file(hero-sunrise\.png|hero-sunset\.png|hero-panorama\.png)", destination: "/images/hero/:file", permanent: true },
      { source: "/sri-lanka-tour-packages", destination: "/packages", permanent: true },
      // the old, unused package admin was merged into the tour-based "Packages" tab
      { source: "/admin/packages/:path*", destination: "/admin/tours", permanent: false },
    ];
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
