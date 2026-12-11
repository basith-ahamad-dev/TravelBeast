import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const cards = [
  {
    title: "Explore Tour Packages",
    description: "Discover carefully planned travel packages and find the perfect holiday for your journey.",
    cta: "Explore Packages",
    href: "/packages",
    image: "/images/places/mirissa.jpg",
    alt: "Palm-covered headland above the sea at Mirissa",
  },
  {
    title: "Discover Destinations",
    description: "Explore Sri Lanka's breathtaking landscapes, historic landmarks, and tropical destinations.",
    cta: "Explore Destinations",
    href: "/destinations",
    image: "/images/places/sigiriya.jpg",
    alt: "Sigiriya rock fortress at sunset",
  },
  {
    title: "Unforgettable Experiences",
    description: "Experience exciting adventures, wildlife, nature, culture, and unforgettable moments.",
    cta: "Discover Experiences",
    href: "/activities",
    image: "/images/places/ella.jpg",
    alt: "A blue train crossing the Nine Arch Bridge in Ella",
  },
];

/** `images` are the three card photos in order (packages, destinations, experiences); each falls back to the built-in photo. */
export function ExploreNavigationCards({ images = [], t }: { images?: string[]; t: (key: string) => string }) {
  return (
    <div className="container-page max-w-[1330px]">
      <div className="mx-auto max-w-3xl text-center">
        <p className="script-line text-[38px] text-[#F04418] sm:text-[50px]">{t("exploreScript")}</p>
        <h2 className="mt-3 font-display text-[clamp(36px,4.8vw,64px)] font-extrabold uppercase leading-[0.95] tracking-tight text-ink">
          {t("exploreTitle")} <span className="text-[#12649A]">{t("exploreAccent")}</span>
        </h2>
        <span aria-hidden className="mx-auto mt-5 block h-1 w-16 rounded-full bg-[#FFC928]" />
        <p className="mx-auto mt-5 max-w-xl text-[16px] leading-7 text-slate-600">
          {t("exploreText")}
        </p>
      </div>

      {/* tablet: two up, with the third across the full row */}
      <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, i) => (
          <li key={card.href} className="md:last:col-span-2 lg:last:col-span-1">
            <Link
              href={card.href}
              className="group relative isolate flex h-[460px] flex-col justify-end overflow-hidden rounded-3xl bg-[#12649A] p-3 shadow-lg focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#F04418] sm:h-[500px] lg:h-[540px]"
            >
              <Image
                src={images[i] || card.image}
                alt={card.alt}
                fill
                sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                className="-z-10 object-cover transition-transform duration-300 group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transform-none"
              />
              {/* fixed minimum height keeps the three panels level when the text wraps differently */}
              <div className="flex min-h-[220px] flex-col items-start rounded-2xl bg-white p-5">
                <h3 className="font-display text-[28px] font-bold uppercase leading-none text-ink">{t(`card${i + 1}Title`)}</h3>
                <p className="mt-3 text-[14px] leading-6 text-slate-600">{t(`card${i + 1}Text`)}</p>
                <div className="mt-auto pt-4">
                  <span className="flex items-center gap-3 rounded-full hover-colorful bg-sunset py-1.5 pl-5 pr-1.5 text-[14px] font-semibold text-white">
                    {t(`card${i + 1}Button`)}
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink">
                      <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
