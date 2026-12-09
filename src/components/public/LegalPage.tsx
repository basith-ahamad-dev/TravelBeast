import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { WebsiteSettings } from "@prisma/client";
import { SmartImage } from "@/components/ui/SmartImage";
import { TravelRouteDivider } from "@/components/public/TravelRouteDivider";
import { Mail, Phone } from "@/components/ui/ContactIcons";
import { sitePhoto } from "@/data/site-photos";

// string = paragraph, string[] = bullet list, { h } = sub-heading
export type LegalBlock = string | string[] | { h: string };
export type LegalSection = { title: string; body: LegalBlock[] };

const slug = (t: string) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const num = (i: number) => String(i + 1).padStart(2, "0");

/** Terms / Privacy layout: left-aligned banner, sticky "On this page" index, numbered sections. */
export function LegalPage({ s, title, updated, intro, contactIntro, sections }: {
  s: WebsiteSettings; title: string; updated: string; intro: string[]; contactIntro: string; sections: LegalSection[];
}) {
  const all: LegalSection[] = [...sections, { title: "Contact Us", body: [] }];
  const image = sitePhoto(s, "bannerAbout");

  return (
    <>
      <section className="relative isolate overflow-hidden bg-deep">
        {image && <SmartImage src={image} alt="" sizes="100vw" priority />}
        <div className="absolute inset-0 bg-gradient-to-b from-deep/85 via-deep/60 to-deep/80" />
        <div className="container-page relative pb-24 pt-36 text-white sm:pb-28 sm:pt-44">
          <nav className="flex items-center gap-1 text-sm text-white/85" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-gold">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span aria-current="page">{title}</span>
          </nav>
          <h1 className="mt-5 font-display text-[clamp(34px,5vw,64px)] font-extrabold uppercase leading-[0.95] tracking-tight !text-white drop-shadow-md">{title}</h1>
          <div className="mt-4 h-1 w-14 rounded bg-gold" />
          <p className="mt-4 text-sm text-white/85">Last Updated: {updated}</p>
        </div>
        <TravelRouteDivider />
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-14">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="font-display text-sm font-extrabold uppercase tracking-wide text-deep">On this page</p>
              <ol className="mt-3 max-h-[360px] space-y-1 overflow-y-auto border-l-2 border-slate-100 pr-1 text-sm">
                {all.map((sec, i) => (
                  <li key={sec.title}>
                    <a href={`#${slug(sec.title)}`} className="-ml-0.5 block border-l-2 border-transparent py-1.5 pl-3 text-slate-600 transition hover:border-ocean hover:text-ocean">
                      <span className="mr-1.5 font-bold text-ocean">{num(i)}</span>{sec.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-5 rounded-2xl bg-deep p-5 text-white">
              <p className="font-display text-xs font-extrabold uppercase tracking-wide text-gold">Questions?</p>
              <p className="mt-2 text-sm text-white/85">We are happy to help. Call or email us any time.</p>
              <div className="mt-4 space-y-2.5 text-sm">
                {s.phone && (
                  <a href={`tel:${s.phone}`} className="flex items-center gap-2.5 rounded-lg border border-white/20 px-3 py-2.5 hover:border-gold">
                    <Phone className="h-4 w-4 shrink-0 text-gold" /> {s.phone}
                  </a>
                )}
                {s.email && (
                  <a href={`mailto:${s.email}`} className="flex items-center gap-2.5 rounded-lg border border-white/20 px-3 py-2.5 hover:border-gold">
                    <Mail className="h-4 w-4 shrink-0 text-gold" /> <span className="whitespace-nowrap text-[13px]">{s.email}</span>
                  </a>
                )}
              </div>
            </div>
          </aside>

          <div className="min-w-0 max-w-3xl">
            <div className="space-y-4 text-[15px] leading-relaxed text-slate-600">
              {intro.map((p) => <p key={p}>{p}</p>)}
            </div>

            <div className="mt-10 space-y-10">
              {sections.map((sec, i) => (
                <article key={sec.title} id={slug(sec.title)} className="scroll-mt-28">
                  <Heading n={i} title={sec.title} />
                  <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-600">
                    {sec.body.map((b, j) =>
                      Array.isArray(b) ? (
                        <ul key={j} className="space-y-2">
                          {b.map((li) => (
                            <li key={li} className="flex gap-3">
                              <span className="mt-2 h-2 w-2 shrink-0 rounded-sm bg-ocean" aria-hidden />
                              <span>{li}</span>
                            </li>
                          ))}
                        </ul>
                      ) : typeof b === "string" ? (
                        <p key={j}>{b}</p>
                      ) : (
                        <h3 key={j} className="pt-2 text-base font-semibold text-deep">{b.h}</h3>
                      )
                    )}
                  </div>
                </article>
              ))}

              <article id="contact-us" className="scroll-mt-28">
                <Heading n={sections.length} title="Contact Us" />
                <div className="mt-3 space-y-1.5 text-[15px] leading-relaxed text-slate-600">
                  <p>{contactIntro}</p>
                  <p><strong>Website:</strong> <a href="https://travelbeast.lk" className="text-ocean no-underline">https://travelbeast.lk</a></p>
                  {s.email && <p><strong>Email:</strong> <a href={`mailto:${s.email}`} className="text-ocean no-underline">{s.email}</a></p>}
                  <p className="pt-2"><Link href="/contact" className="btn-blue">Contact us</Link></p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Heading({ n, title }: { n: number; title: string }) {
  return (
    <h2 className="flex items-center gap-3 font-display text-2xl font-extrabold uppercase tracking-tight text-deep">
      <span className="rounded bg-ocean px-1.5 py-1 text-[11px] font-bold leading-none text-white">{num(n)}</span>
      {title}
    </h2>
  );
}
