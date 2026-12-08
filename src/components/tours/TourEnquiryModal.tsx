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
      <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4">
        <button
          type="button"
          className="btn-primary w-full justify-center px-8! py-4! text-base! font-bold shadow-lg ring-2 ring-gold/40 transition hover:-translate-y-0.5 sm:w-auto sm:min-w-[260px] sm:px-10! sm:py-4! sm:text-lg!"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
        >
          <FormDoc className="h-5 w-5" /> {label}
        </button>
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn w-full justify-center bg-[#25D366] px-8! py-4! text-base! font-bold text-white shadow-lg ring-2 ring-[#25D366]/40 transition hover:-translate-y-0.5 hover:bg-[#1ebe5a] sm:w-auto sm:min-w-[220px] sm:px-10! sm:py-4! sm:text-lg!">
            <WhatsApp className="h-5 w-5" /> WhatsApp us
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
