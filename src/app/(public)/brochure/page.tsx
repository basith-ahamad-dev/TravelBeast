import type { Metadata } from "next";
import Link from "next/link";
import { Download, X } from "lucide-react";
import { FlipBook } from "@/components/public/FlipBook";
import { CtaSection } from "@/components/public/CtaSection";
import { brochure } from "@/data/brochure";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Our Brochure",
  description: "Turn the pages of the TravelBeast Sri Lanka brochure online, or download it as a PDF.",
};

export default async function BrochurePage() {
  const s = await getSettings();
  return (
    <>
      <section className="bg-gradient-to-b from-deep to-[#04243d] pb-4 pt-12 text-white">
        <div className="container-page">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center sm:justify-between sm:text-left">
            <div>
              <h1 className="text-2xl text-white sm:text-3xl">Our Sri Lanka Brochure</h1>
              <p className="text-sm text-white/80">Click or swipe a page to turn it.</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a href={brochure.pdf} download className="btn-primary">
                <Download className="h-4 w-4" /> Download PDF ({brochure.pdfSize})
              </a>
              <Link href="/#brochure" className="btn-ghost">
                <X className="h-4 w-4" /> Close
              </Link>
            </div>
          </div>
          <FlipBook />
        </div>
      </section>
      <CtaSection whatsapp={s.whatsapp} />
    </>
  );
}
