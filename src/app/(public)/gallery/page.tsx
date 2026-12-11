import type { Metadata } from "next";
import { PageBanner } from "@/components/public/PageBanner";
import { getSettings } from "@/lib/queries";
import { sitePhoto } from "@/data/site-photos";
import { ImageGallery } from "@/components/public/ImageGallery";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Gallery" };
export const revalidate = 300; // admin uploads refresh the cache immediately

export default async function GalleryPage() {
  const [images, settings] = await Promise.all([
    db.galleryImage.findMany({ where: { hidden: false }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] }),
    getSettings(),
  ]);
  return (
    <>
      <PageBanner script="Moments from the island" title="Gallery" subtitle="A look at the places waiting for you across Sri Lanka." image={sitePhoto(settings, "bannerGallery")} />
      <section className="section">
        <div className="container-page">
          {images.length === 0 ? (
            <p className="rounded-2xl bg-mist p-12 text-center text-slate-600">Photos are coming soon.</p>
          ) : (
            <ImageGallery layout="grid" items={images.map((i) => ({ url: i.url, alt: i.title }))} />
          )}
        </div>
      </section>
    </>
  );
}
