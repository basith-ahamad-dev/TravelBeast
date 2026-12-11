"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";

const DELAY = 5000;

export type HeroSlide = { src: string; alt: string; className?: string; style?: React.CSSProperties };

/** Auto-playing crossfade behind the hero text. Does not auto-play for visitors who ask for reduced motion. */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  // `index` is a dependency so that picking a dot restarts the countdown
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % slides.length);
    }, DELAY);
    const resume = () => !document.hidden && setIndex((i) => (i + 1) % slides.length);
    document.addEventListener("visibilitychange", resume);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [index, playing, slides.length]);

  return (
    <>
      {slides.map((slide, i) => (
        <div key={slide.src} aria-hidden={i !== index} className={cn("absolute inset-0 transition-opacity duration-1000", i === index ? "opacity-100" : "opacity-0")}>
          <SmartImage src={slide.src} alt={slide.alt} sizes="100vw" priority={i === 0} className={slide.className} style={slide.style} />
        </div>
      ))}
      {/* a soft shade behind the text keeps the heading readable on every photo */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,48,40,0.55)_0%,rgba(8,48,40,0.25)_55%,transparent_80%)]" />

      <div className="absolute inset-x-0 bottom-[clamp(26px,4.5vw,56px)] z-20 flex items-center justify-center px-4">
        <div className="flex items-center rounded-full bg-black/35 px-2 backdrop-blur-sm">
          {slides.map((slide, i) => (
            <button key={slide.src} type="button" onClick={() => setIndex(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index} className="grid h-7 place-items-center px-1">
              <span className={cn("block h-2 rounded-full transition-all", i === index ? "w-6 bg-gold" : "w-2 bg-white/80")} />
            </button>
          ))}
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause slideshow" : "Play slideshow"} className="ml-1 grid h-7 w-7 place-items-center text-white">
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </>
  );
}
