import { ChevronDown } from "lucide-react";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { faqs, seasons, tips, why } from "@/components/tours/content";
import { Art, type ArtName } from "@/components/ui/Art";

// card illustrations, in the same order as `why` and `seasons`
const whyArt: ArtName[] = ["compass", "notepad", "envelope", "support"];
const seasonArt: ArtName[] = ["sun", "boat", "landscape", "surfer2"];

export const jsonLd = (data: unknown) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);

export function GuideSections() {
  return (
    <>
      <section className="section container-page">
        <DisplayHeading script="Travel with us" title="Why Travel With" accent="TravelBeast?" />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {why.map(([t, d], i) => <li key={t} className="card p-6 text-center"><Art name={whyArt[i]} className="mx-auto mb-4 h-20 w-full" /><h3 className="text-lg">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></li>)}
        </ul>
      </section>

      <section className="section bg-mist">
        <div className="container-page">
          <DisplayHeading script="Plan the season" title="Best Time to Visit" accent="Sri Lanka" />
          <p className="mx-auto mt-4 max-w-2xl text-center text-sm">Two monsoons mean there is usually good weather somewhere on the island. Weather varies from year to year.</p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {seasons.map(([when, where, note], i) => (
              <li key={when} className="card border-t-4 border-ocean p-6 text-center">
                <Art name={seasonArt[i]} className="mx-auto mb-4 h-20 w-full" />
                <h3 className="text-lg text-deep">{when}</h3>
                <p className="mt-1 text-sm font-semibold">{where}</p>
                <p className="mt-2 text-sm text-slate-600">{note}</p>
              </li>
            ))}
          </ul>
          <h3 className="mt-14 text-center text-2xl">Travel Tips</h3>
          <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {tips.map(([t, d]) => <li key={t} className="border-l-4 border-gold pl-4"><h4>{t}</h4><p className="text-sm text-slate-600">{d}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="section container-page">
        <DisplayHeading script="Good to know" title="Frequently Asked" accent="Questions" />
        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="card group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">{q}<ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" aria-hidden /></summary>
              <p className="mt-3 text-sm text-slate-600">{a}</p>
            </details>
          ))}
        </div>
        {jsonLd({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) })}
      </section>
    </>
  );
}
