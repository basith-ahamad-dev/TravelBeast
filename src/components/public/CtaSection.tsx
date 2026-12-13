import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { Art } from "@/components/ui/Art";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { WhatsApp } from "@/components/ui/BrandIcons";
import { whatsappLink } from "@/lib/utils";

const DEFAULT_IMAGE =
  "/images/tours/TP-9.jpg";

const bigButton = "w-full justify-center px-8! py-4! text-base! font-bold shadow-lg ring-2 transition hover:-translate-y-0.5 sm:w-auto sm:min-w-[240px] sm:text-lg!";

/**
 * Call to action between content sections. Default is a full-bleed photo banner;
 * `plain` drops the photo and centres the content on a light background.
 */
export function CtaSection({ whatsapp, image, plain }: { whatsapp?: string | null; image?: string | null; plain?: boolean }) {
  const wa = whatsappLink(whatsapp, "Hello TravelBeast, I would like to know more about your packages.");
  if (plain) {
    return (
      <section className="section bg-mist">
        <div className="container-page">
          <DisplayHeading script="Your next adventure" title="Starts" accent="Here.">
            Tell us your dream destination. We will take care of the rest, from flights to hidden gems.
          </DisplayHeading>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
            <Link href="/packages" className={`btn-primary ring-gold/40 ${bigButton}`}>
              Explore Packages <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href={wa || "/contact"} target={wa ? "_blank" : undefined} rel="noopener noreferrer" className={`btn bg-[#25D366] text-white ring-[#25D366]/40 hover:bg-[#1ebe5a] ${bigButton}`}>
              <WhatsApp className="h-5 w-5" /> {wa ? "WhatsApp us" : "Contact us"}
            </Link>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="relative isolate overflow-hidden bg-deep">
      <SmartImage src={image || DEFAULT_IMAGE} alt="" sizes="100vw" />
      <div className="absolute inset-0 bg-gradient-to-r from-deep/80 via-deep/45 to-deep/10" />
      <Art name="sparkle-gold" className="absolute right-[8%] top-10 hidden h-24 sm:block" />
      <div className="container-page relative py-20 sm:py-28">
        <div className="max-w-xl text-white">
          <h2 className="text-white">
            <span className="script-line block text-[40px] font-normal tracking-normal text-gold sm:text-[56px]">Your Next Adventure</span>
            <span className="block font-display text-6xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-8xl">Starts Here.</span>
          </h2>
          <p className="mt-5 font-display text-2xl font-semibold uppercase tracking-wide text-white">Tell us your dream destination.</p>
          <p className="mt-1 text-white/85">We will take care of the rest, from flights to hidden gems.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/packages" className="btn-primary">
              Explore Packages <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={wa || "/contact"} target={wa ? "_blank" : undefined} rel="noopener noreferrer" className="btn-ghost">
              <WhatsApp className="h-4 w-4" /> Contact Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
