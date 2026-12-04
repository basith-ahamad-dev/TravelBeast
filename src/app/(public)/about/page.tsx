import type { Metadata } from "next";
import Image from "next/image";
import { PageBanner } from "@/components/public/PageBanner";
import { CtaSection } from "@/components/public/CtaSection";
import { Art } from "@/components/ui/Art";
import { getSettings } from "@/lib/queries";
import { sitePhoto } from "@/data/site-photos";
// imported so that replacing the file changes its address and no old cached copy is shown
import poster from "../../../../public/images/hero/section-2.jpeg";

export const metadata: Metadata = { title: "About Us" };

const why = [
  { art: "notepad" as const, t: "Carefully planned", d: "Every trip is built around smooth logistics and meaningful experiences." },
  { art: "lifebuoy" as const, t: "Honest advice", d: "Clear answers with no surprises, and options to suit different travellers." },
  { art: "support" as const, t: "Real support", d: "Talk to real people who know the destinations first-hand." },
  { art: "landscape" as const, t: "Memorable places", d: "From quiet beaches to cultural highlights, we pick what is worth your time." },
];

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageBanner script="Who we are" title="About TravelBeast Tourism" subtitle="Travel experiences planned with care." image={sitePhoto(s, "bannerAbout")} />
      <section className="section">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div className="relative mx-auto aspect-square w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5">
            <Image src={poster} alt="Sri Lanka, it's time to explore: beaches, wildlife, hill country trains and adventures" fill sizes="(min-width:640px) 576px, 100vw" className="object-contain" />
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-sunset">Who we are</p>
            <h2 className="h-section">Your partner for unforgettable journeys</h2>
            <p className="mt-4 whitespace-pre-line text-lg text-slate-700">{s.aboutText || "TravelBeast Tourism creates carefully planned travel experiences."}</p>
          </div>
        </div>
      </section>

      {(s.mission || s.vision) && (
        <section className="section bg-mist !py-14">
          <div className="container-page grid gap-6 md:grid-cols-2">
            {s.mission && (
              <div className="card p-8">
                <Art name="growth" className="h-20 w-24" />
                <h3 className="mt-3 text-2xl">Our Mission</h3>
                <p className="mt-2 text-slate-700">{s.mission}</p>
              </div>
            )}
            {s.vision && (
              <div className="card p-8">
                <Art name="compass" className="h-20 w-24" />
                <h3 className="mt-3 text-2xl">Our Vision</h3>
                <p className="mt-2 text-slate-700">{s.vision}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-page">
          <h2 className="h-section mb-10 text-center">Why TravelBeast Tourism?</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(({ art, t, d }) => (
              <div key={t} className="card p-6 text-center">
                <Art name={art} className="mx-auto h-20 w-full" />
                <h3 className="mt-4 text-xl">{t}</h3>
                <p className="mt-2 text-[15px] text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaSection whatsapp={s.whatsapp} />
    </>
  );
}
