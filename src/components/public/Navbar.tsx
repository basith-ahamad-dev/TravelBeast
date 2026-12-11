"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SeasonMode } from "@/data/season";

const left = [
  { href: "/", label: "Home" },
  { href: "/destinations", label: "Destinations" },
  { href: "/activities", label: "Activities" },
  { href: "/packages", label: "Packages" },
];
const right = [
  { href: "/gallery", label: "Gallery" },
  { href: "/travel-guide", label: "Tour Advice" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];
// Contact has its own link and button in the phone layout
const all = [...left, ...right.slice(0, -1)];
// phone menu icons in /public/images/icons/menu
const icons: Record<string, string> = {
  "/": "home",
  "/destinations": "destinations",
  "/activities": "activities",
  "/packages": "packages",
  "/gallery": "gallery",
  "/travel-guide": "tour-advice",
  "/about": "about",
};

const callIcon = (className: string) => (
  <span aria-hidden className={cn("bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]", className)} style={{ maskImage: "url(/images/icons/menu/phone.png)" }} />
);

type Props = {
  logoUrl?: string | null;
  seasonMode?: SeasonMode;
};

export function Navbar({ logoUrl, seasonMode = "off" }: Props) {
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
        "group relative whitespace-nowrap px-1.5 py-2 text-[13px] xl:text-[14px] font-semibold uppercase tracking-wide transition hover:text-sunset",
        active(l.href) ? "text-sunset" : "text-deep",
      )}
    >
      {l.label}
      <span className={cn("absolute inset-x-1.5 -bottom-0.5 h-[3px] origin-left rounded-full bg-gold transition-transform duration-300", active(l.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
    </Link>
  );

  // an admin-uploaded logo still overrides the default brand mark
  const brand = !logoUrl || logoUrl === "/images/brand/logo.jpg" ? "/images/brand/logo-full.png" : logoUrl;
  // seasonal logos: snow swaps in the Christmas logo (pin wearing a Santa cap), sunshine the summer sunrise logo, petals the spring blossom logo, rain the tropical rain logo, leaves the autumn travel logo
  const seasonal = seasonMode === "snow" ? { src: "/season/logo-christmas.webp", w: 700, h: 942 }
    : seasonMode === "sunshine" ? { src: "/season/logo-sunshine.webp", w: 976, h: 1165 }
    : seasonMode === "petals" ? { src: "/season/logo-petals.webp", w: 949, h: 1018 }
    : seasonMode === "rain" ? { src: "/season/logo-rain.webp", w: 1126, h: 1079 }
    : seasonMode === "leaves" ? { src: "/season/logo-leaves.webp", w: 1024, h: 1032 }
    : null;
  const src = seasonal?.src ?? brand;
  const logo = (img: string, className: string) => (
    <Link href="/" aria-label="TravelBeast Tourism home" className={cn("grid grid-rows-[minmax(0,1fr)] place-items-center", className)}>
      <span className={cn("block", img)}>
        <Image src={src} alt="TravelBeast Tourism" width={seasonal?.w ?? 832} height={seasonal?.h ?? 1000} priority className="h-full w-auto max-w-none object-contain" />
      </span>
    </Link>
  );

  // the white curve under the bar that holds the lower half of the logo
  const dip = (className: string) => (
    <svg aria-hidden viewBox="0 0 200 40" preserveAspectRatio="none" className={cn("pointer-events-none absolute left-1/2 top-[calc(100%-2px)] origin-top -translate-x-1/2 fill-white", scrolled && "hidden", className)}>
      <path d="M0 0C46 0 58 40 100 40S154 0 200 0Z" />
    </svg>
  );

  // one white surface edge to edge; the logo sits in a curve that dips into the page below
  return (
    <header className={cn("sticky top-0 z-40 bg-white text-ink transition-[box-shadow,margin] duration-300", scrolled && "mb-4 lg:mb-9")}>
        <div className="relative mx-auto max-w-[1240px] px-4">
        <div className={cn("relative hidden items-center transition-[height] duration-300 lg:grid lg:grid-cols-[1fr_180px_1fr] xl:grid-cols-[1fr_220px_1fr]", scrolled ? "h-[60px]" : "h-[96px]")}>
          <nav className="flex items-center justify-evenly" aria-label="Main">{left.map(link)}</nav>
          <div aria-hidden />
          {dip("h-8 w-[270px] xl:w-[320px]")}
          <nav className="flex items-center justify-evenly" aria-label="More">{right.map(link)}</nav>
        </div>
        <div className={cn("absolute left-1/2 top-0 z-10 hidden -translate-x-1/2 transition-all duration-300 lg:block", scrolled ? "h-[60px]" : "top-[6px] h-[110px]")}>
          {logo(cn("relative h-[92px] transform-gpu transition-transform duration-300", scrolled && "scale-[0.52]"),"h-full w-[134px]")}
        </div>

        {/* mobile / tablet */}
        <div className={cn("relative flex items-center justify-between transition-[height] duration-300 lg:hidden", scrolled ? "h-14" : "h-[66px]")}>
          <Link href="/contact" aria-label="Contact us" className="grid h-11 w-11 place-items-center rounded-full bg-sunset text-white shadow hover-colorful">
            {callIcon("h-6 w-6")}
          </Link>
          {dip("h-4 w-[160px] md:w-[200px]")}
          <div className={cn("absolute left-1/2 top-0 z-10 -translate-x-1/2 transition-all duration-300", scrolled ? "h-14" : "h-[78px]")}>
            {logo(cn("relative h-[68px] transform-gpu transition-transform duration-300", scrolled && "scale-[0.65]"),"h-full w-[88px]")}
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
          {/* starts under the logo's curve so the logo stays in view */}
          {open && (
            <nav
              className={cn(
                "absolute inset-x-3 z-20 mx-auto max-w-md overflow-y-auto rounded-3xl border border-mist bg-white p-3 text-ink shadow-2xl lg:hidden",
                scrolled ? "top-[calc(100%+8px)] max-h-[calc(100dvh-80px)]" : "top-[calc(100%+22px)] max-h-[calc(100dvh-124px)]",
              )}
              aria-label="Mobile"
            >
              <div className="grid grid-cols-3 gap-2">
                {all.map((l) => {
                  const icon = icons[l.href];
                  const on = active(l.href);
                  return (
                    <Link
                      key={l.href}
                      href={l.href}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-2xl px-1 py-3 text-center text-[11px] font-semibold uppercase leading-tight",
                        l.href === "/" && "col-span-3 flex-row justify-center py-2.5",
                        on ? "bg-sunset text-white" : "bg-mist text-deep",
                      )}
                    >
                      {/* used as a mask so the black artwork takes the tile's colour */}
                      <span aria-hidden className={cn(l.href === "/" ? "h-6 w-6" : "h-8 w-8", "[mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]", on ? "bg-white" : "bg-sunset")} style={{ maskImage: `url(/images/icons/menu/${icon}.png)` }} />
                      {l.label}
                    </Link>
                  );
                })}
              </div>
              <Link href="/contact" className="btn-blue mt-3 w-full">
                {callIcon("h-5 w-5")}
                Contact Us Now
              </Link>
            </nav>
          )}
        </div>
      {/* fills as the page is read (browsers with scroll timelines only) */}
      <div aria-hidden className="scroll-progress" />
    </header>
  );
}
