import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "@/components/ui/ContactIcons";
import { Facebook, Instagram, Youtube, TikTok, WhatsApp } from "@/components/ui/BrandIcons";
import { Watermark } from "@/components/ui/DisplayHeading";
import type { WebsiteSettings } from "@prisma/client";
import { whatsappLink } from "@/lib/utils";

type Dest = { id: string; name: string; slug: string };

const links: [string, string][] = [["/", "Home"], ["/about", "About Us"], ["/packages", "Sri Lanka Tour Packages"], ["/destinations", "Destinations"], ["/contact", "Contact"]];
const other: [string, string][] = [["/travel-guide", "Tour Advice"], ["/brochure", "Brochure"], ["/activities", "Activities"], ["/gallery", "Gallery"], ["/#reviews", "Reviews"], ["/contact", "Send an Inquiry"], ["/packages", "All Packages"]];

export function Footer({ s, destinations = [] }: { s: WebsiteSettings; destinations?: Dest[] }) {
  const wa = whatsappLink(s.whatsapp);
  const socials = [
    { href: s.facebookUrl || "https://www.facebook.com", label: "Facebook", Icon: Facebook, cls: "bg-[#3b75c4]" },
    { href: s.instagramUrl || "https://www.instagram.com", label: "Instagram", Icon: Instagram, cls: "bg-gradient-to-r from-[#f9a03f] via-[#e1306c] to-[#8a3ab9]" },
    { href: s.youtubeUrl, label: "YouTube", Icon: Youtube, cls: "bg-[#ff0000]" },
    { href: s.tiktokUrl, label: "TikTok", Icon: TikTok, cls: "bg-black" },
    { href: wa, label: "WhatsApp", Icon: WhatsApp, cls: "bg-[#25D366]" },
  ].filter((x) => x.href);

  const col = "border-white/20 lg:border-l lg:pl-12";
  return (
    <footer className="relative overflow-hidden bg-deep text-white">
      {/* brand watermark */}
      <div className="relative h-[clamp(90px,13vw,200px)] border-b border-white/25">
        <Watermark text="Travel Beast" className="top-6 text-gold/30" />
      </div>

      {/* link columns */}
      <div className="container-page max-w-[1300px]">
        <div className="grid grid-cols-2 gap-x-6 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1.1fr_1fr] lg:gap-x-0">
          <div className="col-span-full py-10 lg:col-span-1 lg:pr-8">
            <Link href="/" className="block max-w-full transition hover:opacity-90" aria-label={s.companyName}>
              <Image
                src={s.footerLogoUrl || "/images/brand/logo-footer-arizona.png"}
                alt={s.footerLogoUrl ? s.companyName : `${s.companyName} by Arizona Group`}
                width={800}
                height={345}
                sizes="(min-width: 1024px) 280px, (min-width: 640px) 260px, 220px"
                // width capped per breakpoint, height capped too so an uploaded logo of any shape stays in proportion
                className="h-auto max-h-[120px] w-auto max-w-[min(220px,100%)] object-contain sm:max-w-[min(260px,100%)] lg:max-w-[min(280px,100%)]"
              />
            </Link>
            <ul className="mt-5 space-y-2.5 text-sm text-white/85">
              {s.phone && <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> <a href={`tel:${s.phone}`} className="hover:text-gold">{s.phone}</a></li>}
              {s.email && <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> <a href={`mailto:${s.email}`} className="break-all hover:text-gold">{s.email}</a></li>}
              {s.address && <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {s.address}</li>}
            </ul>
            {s.footerText && <p className="mt-4 max-w-sm text-sm text-white/70">{s.footerText}</p>}
          </div>

          <nav className={`${col} py-10`} aria-label="Links">
            <h3 className="text-2xl font-normal text-white">Links</h3>
            <ul className="mt-6 space-y-3 text-sm text-white/85">
              {links.map(([href, label]) => <li key={label}><Link href={href} className="transition hover:text-gold">{label}</Link></li>)}
            </ul>
          </nav>

          <nav className={`${col} py-10`} aria-label="Featured trips">
            <h3 className="text-2xl font-normal text-white">Featured Trips</h3>
            <ul className="mt-6 space-y-3 text-sm text-white/85">
              {destinations.slice(0, 6).map((d) => <li key={d.id}><Link href={`/destinations/${d.slug}`} className="transition hover:text-gold">{d.name}</Link></li>)}
              {destinations.length === 0 && <li><Link href="/packages" className="transition hover:text-gold">Browse packages</Link></li>}
            </ul>
          </nav>

          <nav className={`${col} py-10 lg:border-r`} aria-label="Other links">
            <h3 className="text-2xl font-normal text-white">Other Links</h3>
            <ul className="mt-6 space-y-3 text-sm text-white/85">
              {other.map(([href, label]) => <li key={label}><Link href={href} className="transition hover:text-gold">{label}</Link></li>)}
            </ul>
          </nav>
        </div>
      </div>

      {/* follow us */}
      <div className="bg-white/[0.08]">
        <div className="container-page flex max-w-[1300px] flex-col items-start gap-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[15px] uppercase tracking-wide text-white/70">Follow us online:</p>
            <p className="font-display text-4xl font-extrabold uppercase leading-none">{s.companyName}</p>
          </div>
          {socials.length > 0 && (
            <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:flex-wrap">
              {socials.map(({ href, label, Icon, cls }) => (
                <a key={label} href={href!} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-center gap-2.5 rounded-full px-3 py-3.5 text-sm font-medium text-white transition last:odd:col-span-2 hover:-translate-y-0.5 hover:ring-2 hover:ring-white sm:min-w-[150px] sm:px-5 sm:last:odd:col-span-1 ${cls}`}>
                  <Icon className="h-5 w-5" /> {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-white/15 bg-deep text-sm text-white">
        <div className="container-page flex flex-col-reverse items-center gap-3 py-4 lg:flex-row lg:justify-between">
          <span className="text-center">
            &copy; {new Date().getFullYear()} <strong className="font-bold">{s.companyName}</strong>. All rights reserved.
          </span>
          <span className="flex items-center gap-2">
            <span>Design and Developed by</span>
            <a href="https://echilion.com/" target="_blank" rel="noopener noreferrer" aria-label="Echilion" className="flex items-center transition hover:opacity-80">
              <Image src="/images/brand/logo_echilion_tight.png" alt="Echilion" width={395} height={191} className="relative -top-[3px] block h-7 w-auto" />
            </a>
          </span>
          <nav className="flex items-center divide-x divide-white/25" aria-label="Legal">
            <Link href="/terms-and-conditions" className="pr-4 hover:text-gold">Terms and Conditions</Link>
            <Link href="/privacy-policy" className="px-4 hover:text-gold">Privacy Policy</Link>
            <a href="/sitemap.xml" target="_blank" rel="noopener" className="pl-4 hover:text-gold">Sitemap</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
