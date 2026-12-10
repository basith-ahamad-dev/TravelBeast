import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

const BASE = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");

// Rebuild the sitemap at most once an hour so newly published tours show up without a redeploy.
export const revalidate = 3600;

const STATIC_PAGES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/packages", priority: 0.9, changeFrequency: "weekly" },
  { path: "/destinations", priority: 0.8, changeFrequency: "weekly" },
  { path: "/activities", priority: 0.7, changeFrequency: "monthly" },
  { path: "/travel-guide", priority: 0.7, changeFrequency: "monthly" },
  { path: "/gallery", priority: 0.6, changeFrequency: "monthly" },
  { path: "/brochure", priority: 0.6, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.6, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms-and-conditions", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [tours, packages, destinations] = await Promise.all([
    db.tourPackage.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.package.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.destination.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
  ]);

  return [
    ...STATIC_PAGES.map((p) => ({ url: `${BASE}${p.path}`, lastModified: now, changeFrequency: p.changeFrequency, priority: p.priority })),
    ...tours.map((t) => ({ url: `${BASE}/sri-lanka-tour-packages/${t.slug}`, lastModified: t.updatedAt, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...packages.map((p) => ({ url: `${BASE}/packages/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...destinations.map((d) => ({ url: `${BASE}/destinations/${d.slug}`, lastModified: d.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
