"use client";

import { useEffect, useState } from "react";

const TZ = "Asia/Colombo";
const time = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: true });
const date = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "long", year: "numeric" });

/** Live Sri Lanka clock for visitors planning around the time difference. Rendered after mount to avoid hydration mismatch. */
export function LocalTime({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Server time + monotonic timer: changing the device clock/timezone has no effect.
    let base: { server: number; perf: number } | null = null;
    const tick = () => base && setNow(new Date(base.server + (performance.now() - base.perf)));

    const sync = async () => {
      try {
        const t0 = performance.now();
        const res = await fetch("/api/time", { cache: "no-store" });
        const { now: server } = (await res.json()) as { now: number };
        const t1 = performance.now();
        base = { server: server + (t1 - t0) / 2, perf: t1 };
        tick();
      } catch {
        // offline: keep ticking from the last sync; if never synced, show nothing rather than a wrong time
      }
    };

    sync();
    const tickId = setInterval(tick, 1000);
    const syncId = setInterval(sync, 5 * 60 * 1000);
    return () => {
      clearInterval(tickId);
      clearInterval(syncId);
    };
  }, []);

  return (
    <div className={`text-center text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.4)] ${className}`} aria-label="Current local time in Sri Lanka">
      <p className="text-[clamp(10px,2.9vw,12px)] font-medium tracking-wide opacity-90 md:text-xs">Local Time · GMT+5:30</p>
      <p className="min-h-[1.1em] font-display text-[clamp(24px,7vw,32px)] font-extrabold md:text-[clamp(26px,5vw,40px)] uppercase leading-tight tabular-nums" suppressHydrationWarning>
        {now ? time.format(now).toUpperCase() : " "}
      </p>
      <p className="min-h-[1.2em] text-[clamp(11px,3.1vw,13px)] opacity-90 md:text-sm">{now ? date.format(now) : " "}</p>
    </div>
  );
}
