import { cn } from "@/lib/utils";

export type ArtName = "boat" | "compass" | "envelope" | "growth" | "landscape" | "lifebuoy" | "notepad" | "sparkle-gold" | "sun" | "support" | "surfer2";

/** Decorative brand illustration (orange line art from the design set). Purely presentational. */
export function Art({ name, className, style }: { name: ArtName; className?: string; style?: React.CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/images/decor/${name}.png`} alt="" aria-hidden loading="lazy" draggable={false} style={style} className={cn("pointer-events-none select-none object-contain", className)} />
  );
}
