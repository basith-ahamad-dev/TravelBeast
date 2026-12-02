"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Facebook, Instagram, TikTok, WhatsApp, XTwitter } from "@/components/ui/BrandIcons";

const left = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/destinations", label: "Destinations" },
  { href: "/packages", label: "Packages" },
];
const right = [
  { href: "/activities", label: "Activities" },
  { href: "/gallery", label: "Gallery" },
  { href: "/#reviews", label: "Reviews" },
];
const all = [...left, ...right];

type Props = {
  logoUrl?: string | null;
  email?: string | null;
  phone?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  tiktokUrl?: string | null;
  whatsappUrl?: string | null;
};

export function Navbar({ logoUrl, email, phone, facebookUrl, instagramUrl, tiktokUrl, whatsappUrl }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  // slim the header once the page moves; the gap between on/off stops flicker while it resizes
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled((was) => window.scrollY > (was ? 10 : 100));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (href: string) => (href === "/" ? path === "/" : !href.includes("#") && (path.startsWith(href) || (href === "/packages" && path.startsWith("/sri-lanka-tour-packages/"))));
  const link = (l: { href: string; label: string }) => (
    <Link
      key={l.href}
      href={l.href}
      aria-current={active(l.href) ? "page" : undefined}
      className={cn(
        "group relative whitespace-nowrap px-1.5 py-2 text-[13px] font-semibold uppercase tracking-wide transition hover:text-sunset",
        active(l.href) ? "text-sunset" : "text-ink",
      )}
    >
      {l.label}
      <span className={cn("absolute inset-x-1.5 -bottom-0.5 h-[3px] origin-left rounded-full bg-gold transition-transform duration-300", active(l.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
    </Link>
  );

  // an admin-uploaded logo still overrides the default brand mark
  const src = !logoUrl || logoUrl === "/logo.jpg" ? "/logo-full.png" : logoUrl;
  const logo = (img: string, className: string) => (
    <Link href="/" aria-label="TravelBeast Tourism home" className={cn("grid place-items-center", className)}>
      <Image src={src} alt="TravelBeast Tourism" width={832} height={1000} priority className={cn("w-auto max-w-none object-contain", img)} />
    </Link>
  );

  // shown on every page; falls back to the platform home page until a profile URL is set in Admin > Settings
  const socials = [
    { href: facebookUrl || "https://www.facebook.com", label: "Facebook", Icon: Facebook },
    { href: instagramUrl || "https://www.instagram.com", label: "Instagram", Icon: Instagram },
    { href: tiktokUrl || "https://www.tiktok.com", label: "TikTok", Icon: TikTok },
    { href: "https://x.com", label: "X", Icon: XTwitter },
    { href: whatsappUrl || "https://www.whatsapp.com", label: "WhatsApp", Icon: WhatsApp },
  ];

  // negative top lets the contact bar scroll away while the menu row stays pinned
  return (
    <header
      className={cn(
        "sticky -top-11 z-40 text-ink transition-[background-color,box-shadow] duration-300 xl:-top-[52px]",
        scrolled ? "bg-white/90 shadow-[0_12px_28px_-16px_rgba(7,54,90,0.55)] backdrop-blur-md" : "bg-white shadow-[0_8px_20px_-14px_rgba(0,0,0,0.5)]",
      )}
    >
      {/* red contact bar: email left, phone + social icons right */}
      <div className="bg-ocean text-white">
        <div className="mx-auto flex h-11 max-w-[1240px] items-center justify-between px-4 text-sm xl:h-[52px]">
          {email ? (
            <a href={`mailto:${email}`} className="flex items-center gap-3 font-medium hover:text-gold">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ocean"><Mail className="h-4 w-4" aria-hidden /></span>
              <span className="sr-only sm:not-sr-only">{email}</span>
            </a>
          ) : (
            <span className="hidden sm:inline">Discover Sri Lanka, One Adventure at a Time</span>
          )}
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 sm:flex">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-7 w-7 place-items-center rounded-full border border-white/70 transition hover:border-white hover:bg-white hover:text-ocean">
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
            {phone ? (
              <a href={`tel:${phone}`} className="flex items-center gap-3 text-[16px] font-semibold hover:text-gold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ocean"><Phone className="h-4 w-4 fill-current" aria-hidden /></span>
                {phone}
              </a>
            ) : (
              <Link href="/contact" className="font-semibold hover:text-gold">Plan your trip &rarr;</Link>
            )}
          </div>
        </div>
      </div>

      {/* white menu bar, the logo tab rises from it into the red bar */}
      <div className="relative mx-auto max-w-[1240px] px-4">
        <div className={cn("hidden items-center transition-[height] duration-300 xl:grid xl:grid-cols-[1fr_160px_1fr]", scrolled ? "h-[60px]" : "h-[76px]")}>
          <nav className="flex items-center justify-between pr-4" aria-label="Main">{left.map(link)}</nav>
          <div aria-hidden />
          <div className="flex items-center gap-3 pl-4">
            <nav className="flex flex-1 items-center justify-between" aria-label="More">{right.map(link)}</nav>
            <Link href="/contact" className="flex items-center gap-3 whitespace-nowrap rounded-full hover-colorful bg-sunset py-1.5 pl-5 pr-1.5 text-[14px] font-semibold text-white">
              Contact Us
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink"><ArrowUpRight className="h-4 w-4" /></span>
            </Link>
          </div>
        </div>
        <div className={cn("absolute bottom-0 left-1/2 z-10 hidden w-[160px] -translate-x-1/2 transition-all duration-300 xl:block", scrolled ? "h-[60px]" : "h-[128px] bg-white [clip-path:polygon(12px_0,calc(100%-12px)_0,100%_52px,100%_100%,0_100%,0_52px)]")}>
          {logo(cn("transition-[height] duration-300", scrolled ? "h-[54px]" : "h-[112px]"), "h-full w-full")}
        </div>

        {/* mobile / tablet */}
        <div className={cn("relative flex items-center justify-between transition-[height] duration-300 xl:hidden", scrolled ? "h-14" : "h-16")}>
          <Link href="/contact" className="text-[13px] font-semibold uppercase tracking-wide text-ink hover:text-sunset">Contact</Link>
          <div className={cn("absolute bottom-0 left-1/2 z-10 w-[96px] -translate-x-1/2 transition-all duration-300", scrolled ? "h-14" : "h-[86px] bg-white [clip-path:polygon(9px_0,calc(100%-9px)_0,100%_22px,100%_100%,0_100%,0_22px)]")}>
            {logo(cn("transition-[height] duration-300", scrolled ? "h-[50px]" : "h-[76px]"), "h-full w-full")}
          </div>
          <button
            className="grid h-11 w-11 place-items-center rounded-full hover-colorful bg-sunset text-white shadow"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
          {open && (
            <nav className="absolute inset-x-4 top-[calc(100%+8px)] z-20 rounded-3xl bg-white p-3 text-ink shadow-xl xl:hidden" aria-label="Mobile">
              {all.map((l) => (
                <Link key={l.href} href={l.href} className={cn("block rounded-2xl px-4 py-3 text-sm font-semibold uppercase tracking-wide", active(l.href) ? "bg-mist text-sunset" : "text-ink hover:bg-mist")}>
                  {l.label}
                </Link>
              ))}
              <Link href="/contact" className="btn-blue mt-2 w-full">Contact Us Now</Link>
            </nav>
          )}
      </div>
      {/* fills as the page is read (browsers with scroll timelines only) */}
      <div aria-hidden className="scroll-progress" />
    </header>
  );
}
