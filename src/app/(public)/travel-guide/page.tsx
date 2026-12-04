import type { Metadata } from "next";
import Image from "next/image";
import { PageBanner } from "@/components/public/PageBanner";
import { BrochureBanner } from "@/components/public/BrochureBanner";
import { CtaSection } from "@/components/public/CtaSection";
import { PhotoTiles, SectionTitle } from "@/components/public/PhotoTiles";
import { getSettings } from "@/lib/queries";
import { about, facts, foods, hotels, malls, notes, sports, transport } from "@/data/travel-guide";

export const metadata: Metadata = {
  title: "Sri Lanka Tour Advice",
  description: "Facts, food, activities, transport, currency, hotels and shopping: what to know before visiting Sri Lanka.",
};

const sections = [["about", "The island"], ["activities", "Activities"], ["food", "Food"], ["transport", "Getting around"], ["currency", "Currency"], ["hotels", "Hotels"], ["shopping", "Shopping"]];

export default async function TravelGuidePage() {
  const s = await getSettings();
  return (
    <>
      <PageBanner script="It's time to explore" title="Sri Lanka Tour Advice" subtitle="What to see, eat and know before you fly." image="/brochure/banners/sunset-swing.jpg" crumbs={[["Home", "/"]]} />

      <nav aria-label="On this page" className="border-b border-ocean/15 bg-mist">
        <ul className="container-page no-scrollbar flex gap-2 overflow-x-auto py-3 lg:justify-center">
          {sections.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} className="block whitespace-nowrap rounded-full border border-ocean/30 bg-white px-4 py-1.5 text-sm font-semibold text-deep hover:bg-deep hover:text-white">{label}</a></li>
          ))}
        </ul>
      </nav>

      <section id="about" className="section">
        <div className="container-page">
          <SectionTitle script="What do you know about" title="Sri Lanka?" />
          <dl className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {facts.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end rounded-2xl bg-deep px-3 py-6 text-center text-white sm:px-6">
                <dt className="mt-1 text-sm text-white/80">{label}</dt>
                <dd className="font-display whitespace-nowrap text-3xl font-extrabold text-gold sm:text-5xl">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mx-auto mt-10 max-w-3xl space-y-4 text-slate-700">{about.map((p) => <p key={p}>{p}</p>)}</div>
        </div>
      </section>

      <section id="activities" className="section bg-mist">
        <div className="container-page">
          <SectionTitle script="Feel the rush" title="Sports & activities" />
          <PhotoTiles items={sports} aspect="aspect-square" />
        </div>
      </section>

      <section id="food" className="section">
        <div className="container-page">
          <SectionTitle script="Taste the island" title="Famous foods" />
          <PhotoTiles items={foods} aspect="aspect-[4/3]" />
        </div>
      </section>

      <section id="transport" className="section bg-mist">
        <div className="container-page">
          <SectionTitle script="On the move" title="Getting around" />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {transport.map((t) => (
              <li key={t.name} className="card overflow-hidden">
                <div className="relative aspect-[4/3]"><Image src={t.image} alt={t.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" /></div>
                <div className="p-5"><h3 className="text-lg">{t.name}</h3><p className="mt-1 text-sm text-slate-600">{t.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="currency" className="section">
        <div className="container-page">
          <SectionTitle script="Money matters" title="Sri Lankan rupee notes" />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((n) => (
              <li key={n.value} className="text-center">
                <Image src={n.image} alt={`${n.value} rupee note`} width={700} height={350} sizes="(min-width:1024px) 33vw, 50vw" className="h-auto w-full rounded-xl shadow-card" />
                <p className="mt-2 text-sm font-semibold">Rs. {n.value.toLocaleString("en-US")}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="hotels" className="section bg-mist">
        <div className="container-page">
          <SectionTitle script="Where to stay" title="Popular hotels" />
          <PhotoTiles items={hotels} aspect="aspect-[4/3]" />
        </div>
      </section>

      <section id="shopping" className="section">
        <div className="container-page">
          <SectionTitle script="Retail therapy" title="Shopping malls" />
          <PhotoTiles items={malls} aspect="aspect-[4/3]" />
        </div>
      </section>

      <BrochureBanner />
      <CtaSection whatsapp={s.whatsapp} />
    </>
  );
}
