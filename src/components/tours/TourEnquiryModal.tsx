"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { X } from "lucide-react";
import { TourEnquiry } from "@/components/tours/TourEnquiry";
import { FormDoc, WhatsApp } from "@/components/ui/BrandIcons";
import { whatsappLink } from "@/lib/utils";

/** Button that opens the enquiry form in a pop-up instead of showing it inline. */
export function TourEnquiryModal({ label = "Enquire now", ...props }: ComponentProps<typeof TourEnquiry> & { label?: string }) {
  const [open, setOpen] = useState(false);
  const wa = whatsappLink(props.whatsapp, `Hello TravelBeast, I would like to enquire about ${props.tour ? `"${props.tour.title}"` : "a custom Sri Lanka tour"}.`);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <FormDoc className="h-4 w-4" /> {label}
        </button>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white hover:bg-[#1ebe5a]">
            <WhatsApp className="h-4 w-4" /> WhatsApp us
          </a>
        )}
      </div>
      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div role="dialog" aria-modal="true" aria-label={label} className="relative my-auto w-full max-w-xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white text-slate-600 shadow ring-1 ring-slate-900/10 transition hover:bg-mist hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
            <TourEnquiry {...props} compact />
          </div>
        </div>
      )}
    </>
  );
}
