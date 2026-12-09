import type { Metadata } from "next";
import { Clock } from "lucide-react";
import { Mail, MapPin, Phone } from "@/components/ui/ContactIcons";
import { Facebook, Instagram, Youtube, TikTok as Music2, WhatsApp } from "@/components/ui/BrandIcons";
import { PageBanner } from "@/components/public/PageBanner";
import { sitePhoto } from "@/data/site-photos";
import { InquiryForm } from "@/components/public/InquiryForm";
import { getSettings } from "@/lib/queries";
import { db } from "@/lib/db";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Contact Us" };

export default async function ContactPage() {
  const [s, packages] = await Promise.all([
    getSettings(),
    db.package.findMany({
      where: { published: true, destination: { published: true } },
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    }),
  ]);
  const wa = whatsappLink(s.whatsapp, "Hello TravelBeast, I would like to plan a trip.");
  const socials = [
    { href: s.facebookUrl, label: "Facebook", Icon: Facebook },
    { href: s.instagramUrl, label: "Instagram", Icon: Instagram },
    { href: s.tiktokUrl, label: "TikTok", Icon: Music2 },
    { href: s.youtubeUrl, label: "YouTube", Icon: Youtube },
  ].filter((x) => x.href);

  const quick = [
    s.phone && { label: "Call us", value: s.phone, href: `tel:${s.phone}`, Icon: Phone },
    s.email && { label: "Email us", value: s.email, href: `mailto:${s.email}`, Icon: Mail },
    s.address && { label: "Visit us", value: s.address, href: undefined, Icon: MapPin },
  ].filter(Boolean) as { label: string; value: string; href?: string; Icon: typeof Phone }[];

  return (
    <>
      <PageBanner script="Say hello" title="Contact Us" subtitle="Tell us about your dream trip and we will be in touch." image={sitePhoto(s, "bannerContact")} />

      <section className="section">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch">
            {/* Left: contact info panel */}
            <div className="relative flex flex-col overflow-hidden rounded-3xl bg-ocean p-7 text-white shadow-lg sm:p-9">
              <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-white/10" />
              <span aria-hidden className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-sunset/25" />
              <div className="relative flex flex-1 flex-col">
                <h2 className="text-3xl text-white sm:text-4xl">Get in touch</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-white/80">
                  Questions, a tailor-made itinerary or help with a booking? Our friendly team is ready to help.
                </p>

                <ul className="mt-7 space-y-4">
                  {quick.map(({ label, value, href, Icon }) => {
                    const body = (
                      <>
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 text-gold">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs text-white/70">{label}</span>
                          <span className="block break-words text-[15px] font-semibold">{value}</span>
                        </span>
                      </>
                    );
                    return (
                      <li key={label}>
                        {href ? (
                          <a href={href} className="flex items-center gap-4 transition hover:opacity-80">{body}</a>
                        ) : (
                          <div className="flex items-center gap-4">{body}</div>
                        )}
                      </li>
                    );
                  })}
                  {wa && (
                    <li>
                      <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 transition hover:opacity-80">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 text-gold">
                          <WhatsApp className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs text-white/70">WhatsApp</span>
                          <span className="block text-[15px] font-semibold">Chat with us</span>
                        </span>
                      </a>
                    </li>
                  )}
                </ul>

                <div className="mt-auto pt-8">
                  {socials.length > 0 && (
                    <>
                      <h3 className="text-lg text-white">Stay Connected</h3>
                      <div className="mt-3 flex flex-wrap gap-3">
                        {socials.map(({ href, label, Icon }) => (
                          <a key={label} href={href!} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white transition hover:-translate-y-0.5 hover:bg-gold hover:text-ink">
                            <Icon className="h-4 w-4" />
                          </a>
                        ))}
                      </div>
                    </>
                  )}
                  <p className="mt-5 flex items-center gap-2 text-sm text-white/70">
                    <Clock className="h-4 w-4 text-gold" /> We usually reply within a few hours.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: form */}
            <div className="card flex flex-col p-6 sm:p-8">
              <span className="text-sm font-semibold uppercase tracking-wider text-sunset">Send a message</span>
              <h2 className="mb-5 mt-1 text-2xl sm:text-3xl">Plan your trip with us</h2>
              <InquiryForm packages={packages} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
