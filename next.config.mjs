/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // fewer widths = fewer Vercel image transformations per photo (defaults generate up to 16)
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [64, 128, 256, 384],
    formats: ["image/webp"],
    qualities: [75, 90],
    // keep optimized copies for 31 days; uploads get unique file names, so nothing goes stale
    minimumCacheTTL: 2678400,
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
  async rewrites() {
    // photos an admin can change live in the database (scripts/import-photos.ts); used only when no file is in public/
    const folders = ["images/hero", "images/tours", "images/gallery", "images/places", "brochure/guests", "brochure/places"];
    return {
      fallback: folders.flatMap((folder) =>
        ["jpg", "jpeg", "png", "webp"].map((ext) => ({
          source: `/${folder}/:name.${ext}`,
          destination: `/media/site-${folder.replace("/", "-")}-:name.${ext.replace("jpeg", "jpg")}`,
        })),
      ),
    };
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
