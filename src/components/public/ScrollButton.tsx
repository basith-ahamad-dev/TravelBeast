"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** Floating button above WhatsApp: scrolls one screen down at the top of a page, back to the top after that. */
export function ScrollButton() {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const onScroll = () => setUp(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label={up ? "Back to top" : "Scroll down"}
      onClick={() => (up ? window.scrollTo({ top: 0 }) : window.scrollBy({ top: window.innerHeight * 0.85 }))}
      className="scroll-btn fixed bottom-[88px] right-5 z-30 grid h-14 w-14 place-items-center rounded-full border-2 border-white bg-ocean text-white shadow-lg transition hover:scale-110 hover:bg-sunset"
    >
      <ChevronUp className={cn("h-7 w-7 transition-transform duration-300", !up && "rotate-180")} strokeWidth={3.5} strokeLinecap="square" strokeLinejoin="miter" aria-hidden />
    </button>
  );
}
