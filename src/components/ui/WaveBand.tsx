import { cn } from "@/lib/utils";

export const WAVE = {
  deep: "#094d77",
  teal: "#096898",
  sky: "#096898",
  orange: "#f93904",
  amber: "#f6df20",
  gold: "#f6df20",
  white: "#ffffff",
} as const;

const STEP = 10; // px between stacked wave crests
const CREST = 28; // px height of one wave

/**
 * Striped, scalloped section divider. `layers` are painted top to bottom; the LAST colour should be
 * the colour of the section that follows. With `flip`, the band hangs from the section above instead
 * (give it that section's colour via `bg`).
 */
export function WaveBand({ layers, bg, flip, className }: { layers: string[]; bg?: string; flip?: boolean; className?: string }) {
  const height = CREST + (layers.length - 1) * STEP;
  return (
    <div
      aria-hidden
      className={cn(!className?.includes("absolute") && "relative", "w-full overflow-hidden", className)}
      style={{ height, background: bg, transform: flip ? "scaleY(-1)" : undefined }}
    >
      {layers.map((color, i) => (
        <div key={i} className="wave-layer" style={{ top: i * STEP, background: color, ["--wave-x" as string]: `${(i * 41) % 110}px` }} />
      ))}
    </div>
  );
}
