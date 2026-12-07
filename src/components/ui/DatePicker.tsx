"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  value: string; // YYYY-MM-DD or ""
  onChange: (value: string) => void;
  min?: string; // YYYY-MM-DD
  id?: string;
  placeholder?: string;
  className?: string;
  "aria-invalid"?: boolean;
};

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const parse = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null;
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/** Styled date picker that replaces the browser's native calendar. Value stays a YYYY-MM-DD string. */
export function DatePicker({ value, onChange, min, id, placeholder = "Select a date", className, "aria-invalid": invalid }: Props) {
  const uid = useId();
  const [pos, setPos] = useState<{ top: number; left: number; flip: boolean } | null>(null);
  const [view, setView] = useState({ y: 0, m: 0 });
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const open = !!pos;
  const sel = parse(value);
  const lo = min ? parse(min) : null;
  const now = new Date();
  const todayIso = iso(now.getFullYear(), now.getMonth(), now.getDate());

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const away = (e: MouseEvent) => {
      if (!btn.current?.contains(e.target as Node) && !box.current?.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && (close(), btn.current?.focus());
    const scroll = (e: Event) => !box.current?.contains(e.target as Node) && close();
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", close);
    };
  }, [pos]);

  function show() {
    const r = btn.current!.getBoundingClientRect();
    const flip = window.innerHeight - r.bottom < 340 && r.top > window.innerHeight - r.bottom;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - 296));
    setPos({ top: flip ? r.top - 6 : r.bottom + 6, left, flip });
    const base = sel ?? lo ?? { y: now.getFullYear(), m: now.getMonth() };
    setView({ y: base.y, m: base.m });
  }

  function shift(n: number) {
    setView((v) => {
      const d = new Date(v.y, v.m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  }

  const first = (new Date(view.y, view.m, 1).getDay() + 6) % 7; // Monday first
  const total = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(first).fill(0), ...Array.from({ length: total }, (_, i) => i + 1)];
  const canPrev = !lo || view.y > lo.y || (view.y === lo.y && view.m > lo.m);
  const label = sel ? new Date(sel.y, sel.m, sel.d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

  return (
    <>
      <button
        ref={btn}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${uid}-cal`}
        aria-invalid={invalid}
        onClick={() => (open ? setPos(null) : show())}
        className={cn("input flex items-center justify-between gap-2 text-left", className)}
      >
        <span className={cn("min-w-0 flex-1 truncate", !label && "text-slate-400")}>{label || placeholder}</span>
        <CalendarDays className="h-4 w-4 shrink-0 text-slate-500" />
      </button>
      {pos && (
        <div
          ref={box}
          id={`${uid}-cal`}
          role="dialog"
          aria-label="Choose a date"
          style={{ left: pos.left, ...(pos.flip ? { bottom: window.innerHeight - pos.top } : { top: pos.top }) }}
          className="fixed z-[100] w-[18rem] max-w-[calc(100vw-1rem)] rounded-2xl bg-white p-3 shadow-xl ring-1 ring-slate-900/10"
        >
          <div className="mb-2 flex items-center justify-between">
            <button type="button" onClick={() => shift(-1)} disabled={!canPrev} aria-label="Previous month" className="grid h-8 w-8 place-items-center rounded-full text-slate-600 transition hover:bg-mist disabled:opacity-30 disabled:hover:bg-transparent">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="text-sm font-semibold text-ink">{MONTHS[view.m]} {view.y}</p>
            <button type="button" onClick={() => shift(1)} aria-label="Next month" className="grid h-8 w-8 place-items-center rounded-full text-slate-600 transition hover:bg-mist">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 text-center">
            {DAYS.map((d) => <span key={d} className="py-1 text-[11px] font-semibold uppercase text-slate-400">{d}</span>)}
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const v = iso(view.y, view.m, d);
              const off = !!min && v < min;
              const on = v === value;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={off}
                  onClick={() => { onChange(v); setPos(null); btn.current?.focus(); }}
                  className={cn(
                    "mx-auto grid h-9 w-9 place-items-center rounded-full text-sm transition",
                    on ? "bg-ocean font-semibold text-white" : "text-slate-700 hover:bg-mist",
                    !on && v === todayIso && "font-semibold text-ocean ring-1 ring-ocean/40",
                    off && "cursor-not-allowed text-slate-300 hover:bg-transparent",
                  )}
                >
                  {d}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-sm font-semibold">
            <button type="button" onClick={() => { onChange(""); setPos(null); }} className="text-slate-500 hover:text-ink">Clear</button>
            {(!min || todayIso >= min) && (
              <button type="button" onClick={() => { onChange(todayIso); setPos(null); }} className="text-ocean hover:text-deep">Today</button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
