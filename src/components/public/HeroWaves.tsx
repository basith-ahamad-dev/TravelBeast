import { TravelRouteDivider } from "@/components/public/TravelRouteDivider";

/**
 * Organic white wave edges for the hero, plus a few light travel details:
 * a sparkle bottom-right.
 * Purely decorative; sits above the photo and below the hero content.
 */
export function HeroWaves() {
  return (
    <>
      {/* bottom wave: mirrors the top with a different rhythm so the pair feels hand-drawn */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[72px] translate-y-9" style={{ filter: "drop-shadow(0 -6px 8px rgba(0,0,0,0.5))" }}>
        <TravelRouteDivider marks={false} />
      </div>

      {/* solid white seam cover: the hero height is fractional, so the photo can peek through as a hairline at the very bottom */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[3px] bg-white" />

      {/* small yellow sparkle above the WhatsApp button */}
      <svg aria-hidden viewBox="0 0 50 40" className="pointer-events-none absolute bottom-[clamp(40px,6.5vw,100px)] right-[clamp(8px,2.5vw,48px)] z-[6] hidden h-auto w-[clamp(28px,3vw,50px)] sm:block">
        <g stroke="#fbbf24" strokeWidth="5" strokeLinecap="round">
          <path d="M6 24 16 28" /><path d="M20 8 24 18" /><path d="M38 4 36 14" />
        </g>
      </svg>
    </>
  );
}
