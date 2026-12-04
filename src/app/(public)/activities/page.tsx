import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageBanner } from "@/components/public/PageBanner";
import { getSettings } from "@/lib/queries";
import { sitePhoto } from "@/data/site-photos";
import { SmartImage } from "@/components/ui/SmartImage";
import { activities } from "@/data/activities";

import { PhotoTiles, SectionTitle } from "@/components/public/PhotoTiles";
import { sports } from "@/data/travel-guide";

export const metadata: Metadata = {
  title: "Experiences & Activities",
  description: "Wildlife safaris, hiking, beaches, culture and more experiences across Sri Lanka.",
};

export default async function ActivitiesPage() {
  return (
    <>
      <PageBanner title="Experiences & Activities" subtitle="Adventure, wildlife, nature and culture across Sri Lanka." image={sitePhoto(await getSettings(), "bannerActivities")} crumbs={[["Home", "/"]]} />
      <section className="section">
        <ul className="container-page grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((a) => (
            <li key={a.title}>
              <Link href={a.href} className="group relative isolate block h-[380px] overflow-hidden rounded-2xl bg-deep">
                <SmartImage src={a.image} alt={a.title} className="transition duration-300 group-hover:scale-[1.04]" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <span className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-ink"><ArrowUpRight aria-hidden className="h-4 w-4" /></span>
                <h2 className="absolute bottom-6 left-6 right-6 font-display text-[26px] font-bold uppercase leading-tight text-white">{a.title}</h2>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="section bg-mist">
        <div className="container-page">
          <SectionTitle script="Wow!" title="Popular sports activities" />
          <PhotoTiles items={sports} aspect="aspect-square" />
        </div>
      </section>
    </>
  );
}
