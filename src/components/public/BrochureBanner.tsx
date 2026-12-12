/* eslint-disable @next/next/no-img-element -- pages are pre-sized webp files */
import Link from "next/link";
import { DownloadTray, OpenBook } from "@/components/ui/BrandIcons";
import { SmartImage } from "@/components/ui/SmartImage";
import { brochure } from "@/data/brochure";
import { homeText } from "@/data/home-content";
import { focusMap, photoFrame } from "@/data/photo-focus";
import { places } from "@/data/places";
import { sitePhoto } from "@/data/site-photos";
import { getSettingsCached, listDestinations } from "@/lib/queries";

/** Full-width photo with a blue fade from the left, inviting visitors to read or download the brochure. */
export async function BrochureBanner() {
  const [s, destinations] = await Promise.all([getSettingsCached(), listDestinations()]);
  const photo = sitePhoto(s, "brochureBackground");
  const t = homeText(s.homeContent, { brand: s.companyName || "TravelBeast Tourism", count: brochure.pages, destinations: destinations.length, places: places.length, phone: s.phone, email: s.email, whatsapp: s.whatsapp, address: s.address });
  return (
    <section id="brochure" className="relative isolate overflow-hidden bg-deep">
      <SmartImage src={photo} alt="" sizes="100vw" {...photoFrame(photo, focusMap(s.sitePhotos))} />
      <div className="absolute inset-0 bg-gradient-to-r from-deep/95 via-deep/65 to-transparent" />
      <div className="container-page relative flex flex-col gap-12 py-16 sm:py-24 md:flex-row md:items-center md:justify-between">
        <div className="mx-auto max-w-md text-center text-white md:mx-0 md:text-left">
          <h2 className="text-3xl uppercase text-white sm:text-4xl">{t("brochureTitle")}</h2>
          <p className="mt-4 text-white/90">
            {t("brochureText")}
          </p>
          <div className="mx-auto mt-7 flex max-w-60 flex-col gap-3 md:mx-0">
            <Link href="/brochure" className="btn-primary"><OpenBook className="h-4 w-4" /> {t("brochureReadButton")}</Link>
            <a href={brochure.pdf} download className="btn bg-white text-deep hover:bg-mist"><DownloadTray className="h-4 w-4" /> {t("brochureDownloadButton")}</a>
          </div>
        </div>
        <Link href="/brochure" aria-label="Open the brochure" className="book3d mx-auto block w-48 shrink-0 sm:w-60 md:mx-0 md:mr-16 lg:w-72">
          <div className="book3d-body" style={{ aspectRatio: `${brochure.width} / ${brochure.height}` }}>
            {/* back board and the first page, seen once the cover swings open */}
            <span className="absolute inset-0 rounded-r-md bg-deep shadow-2xl" />
            <img src={brochure.page(1)} alt="" loading="lazy" className="absolute inset-0 h-full w-full rounded-r-md bg-white object-cover [transform:translateZ(12px)]" />
            <div className="book3d-cover absolute inset-0">
              <img src={brochure.page(0)} alt="Brochure cover" loading="lazy" className="absolute inset-0 h-full w-full rounded-r-md object-cover shadow-xl [backface-visibility:hidden]" />
              <span aria-hidden className="absolute inset-0 grid place-items-center rounded-l-md bg-mist p-4 text-center font-script text-2xl text-ocean [backface-visibility:hidden] [transform:rotateY(180deg)] lg:text-3xl">Explore Sri Lanka</span>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
