import type { Metadata } from "next";
import { PageBanner } from "@/components/public/PageBanner";
import { ImageGallery } from "@/components/public/ImageGallery";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Gallery" };
export const dynamic = "force-dynamic"; // show new admin uploads straight away

export default async function GalleryPage() {
  const images = await db.galleryImage.findMany({ orderBy: [{ featured: "desc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageBanner script="Moments from the island" title="Gallery" subtitle="A look at the places waiting for you across Sri Lanka." image="/Tourist_Places/TP-12.jpg" />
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
