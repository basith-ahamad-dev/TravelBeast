/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Turbopack (next dev) gets images.loaderFile as a backslash path on Windows and cannot resolve it,
  // which throws "missing loader prop"; point it at the loader with a forward-slash path instead.
  turbopack: {
    resolveAlias: {
      "next/dist/shared/lib/image-loader": "./src/lib/image-loader.ts",
      "next/dist/esm/shared/lib/image-loader": "./src/lib/image-loader.ts",
    },
  },
  images: {
    // Vercel's image optimizer quota ran out (402 errors, images showed only alt text):
    // a custom loader serves photos directly, with Cloudinary doing its own resizing.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [64, 128, 256, 384],
    qualities: [75, 90],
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
