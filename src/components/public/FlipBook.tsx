"use client";

/* eslint-disable @next/next/no-img-element -- pages are pre-sized webp files */
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, List, Maximize2, Minimize2, Volume2, VolumeX, X, ZoomIn } from "lucide-react";
import { brochure, brochureMenu } from "@/data/brochure";
import { playPageTurn } from "./pageSound";

const { pages, width, height } = brochure;
const exists = (i: number) => i >= 0 && i < pages;

type Turn = { dir: 1 | -1; from: number };

// a turning page is a chain of narrow strips, each hinged on the one before, so the paper can bend
const STRIPS = 10;
const MUTE_KEY = "tb-brochure-muted";

type LeafProps = {
  front: number;
  back?: number; // left out on phones, where the page just swings out of sight
  side: "right" | "left"; // which side of its hinge the page lies on
  className: string;
  onDone: () => void;
};

function Leaf({ front, back, side, className, onDone }: LeafProps) {
  const face = (page: number, slice: number, flipped: boolean) =>
    exists(page) ? (
      <span
        className={`leaf-face ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
        style={{ backgroundImage: `url(${brochure.page(page)})`, backgroundPositionX: `${(slice / (STRIPS - 1)) * 100}%`, backgroundSize: `${STRIPS * 100}% 100%` }}
      />
    ) : null;

  // i counts outwards from the spine
  const strip = (i: number): React.ReactNode => {
    const out = side === "right" ? i : STRIPS - 1 - i;
    return (
      <div
        className={`leaf-strip ${side === "right" ? "origin-left" : "origin-right"} ${i ? "leaf-bend" : className}`}
        style={i ? { [side === "right" ? "left" : "right"]: "100%", width: "100%" } : { [side === "right" ? "left" : "right"]: 0, width: `${100 / STRIPS}%` }}
        onAnimationEnd={i ? undefined : (e) => e.target === e.currentTarget && onDone()}
      >
        {face(front, out, false)}
        {back !== undefined && face(back, STRIPS - 1 - out, true)}
        {i < STRIPS - 1 && strip(i + 1)}
      </div>
    );
  };
  return strip(0);
}

/**
 * The brochure as a book. `page` is the page being read (0-based).
 * Wide screens show two pages (the cover alone, then 2–3, 4–5 …); phones show one.
 */
export function FlipBook() {
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [double, setDouble] = useState(true);
  const [full, setFull] = useState(false);
  const [muted, setMuted] = useState(false);
  const [menu, setMenu] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDouble(mq.matches);
    update();
    mq.addEventListener("change", update);
    const onFull = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFull);
    return () => {
      mq.removeEventListener("change", update);
      document.removeEventListener("fullscreenchange", onFull);
    };
  }, []);

  useEffect(() => {
    try {
      setMuted(localStorage.getItem(MUTE_KEY) === "1");
    } catch {} // storage can be blocked; sound then just starts on
  }, []);
  const toggleSound = () => {
    setMuted(!muted);
    try {
      localStorage.setItem(MUTE_KEY, muted ? "0" : "1");
    } catch {}
  };

  // a "view" is one opening of the book: a spread, or a single page on phones
  const last = double ? Math.floor(pages / 2) : pages - 1;
  const view = double ? Math.ceil(page / 2) : page;
  const pageOfView = (v: number) => (double ? Math.max(0, v * 2 - 1) : v);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (turn) return;
      const next = view + dir;
      if (next < 0 || next > last) return;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setTurn({ dir, from: view });
      setPage(double ? Math.max(0, next * 2 - 1) : next);
      if (!muted) playPageTurn();
    },
    [turn, view, last, double, muted],
  );

  const jump = (p: number) => {
    setTurn(null);
    setPage(Math.min(pages - 1, Math.max(0, p)));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
      if (menu || e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, menu]);

  // fetch the neighbouring pages before they are turned to
  useEffect(() => {
    for (let i = page - 3; i <= page + 4; i++) if (exists(i)) new window.Image().src = brochure.page(i);
  }, [page]);

  const img = (i: number) =>
    exists(i) ? (
      <img src={brochure.page(i)} alt={`Brochure page ${i + 1} of ${pages}`} width={width} height={height} draggable={false} className="h-full w-full bg-white object-cover" />
    ) : null;

  // pages lying flat, plus the one leaf in the air while turning
  const left = (v: number) => v * 2 - 1;
  const right = (v: number) => v * 2;
  const from = turn?.from ?? view;
  const forward = turn?.dir === 1;

  // keep a lone cover (or back page) in the middle of the stage
  const shift = !double ? 0 : view === 0 ? -25 : view === last && pages % 2 === 0 ? 25 : 0;

  const half = "absolute inset-y-0 w-1/2 overflow-hidden";
  const shown = double ? [left(view), right(view)].filter(exists) : [view];
  const label = `${shown.map((i) => i + 1).join("–")} / ${pages}`;
  const tool = "grid h-11 w-9 sm:w-11 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/15 disabled:opacity-30";

  return (
    <div ref={root} className="relative flex flex-col items-center justify-center gap-3 [&:fullscreen]:bg-deep [&:fullscreen]:p-4">
      <div
        className="relative w-full select-none touch-pan-y [perspective:2200px]"
        style={{ maxWidth: `calc(max(360px, 100svh - ${full ? 110 : 322}px) * ${((double ? 2 : 1) * width) / height})`, minWidth: "min(100%, 280px)" }}
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const moved = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(moved) > 40) return go(moved < 0 ? 1 : -1);
          const box = e.currentTarget.getBoundingClientRect();
          go(e.clientX > box.left + box.width / 2 ? 1 : -1);
        }}
        onPointerCancel={() => (startX.current = null)}
      >
        <div
          className="relative w-full cursor-pointer transition-transform duration-700 [transform-style:preserve-3d]"
          style={{ aspectRatio: `${(double ? 2 : 1) * width} / ${height}`, transform: `translateX(${shift}%)` }}
        >
          {double ? (
            <>
              <div className={`${half} left-0 ${exists(left(turn && forward ? from : view)) ? "shadow-2xl" : ""}`}>
                {img(left(turn && forward ? from : view))}
                <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/25 to-transparent" />
              </div>
              <div className={`${half} left-1/2 ${exists(right(turn && !forward ? from : view)) ? "shadow-2xl" : ""}`}>
                {img(right(turn && !forward ? from : view))}
                <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/20 to-transparent" />
              </div>
              {turn && (
                <div key={`${turn.from}${turn.dir}`} className={`pointer-events-none absolute inset-y-0 w-1/2 [transform-style:preserve-3d] ${forward ? "left-1/2" : "left-0"}`}>
                    <Leaf
                      front={forward ? right(from) : left(from)}
                      back={forward ? left(view) : right(view)}
                      side={forward ? "right" : "left"}
                      className={forward ? "animate-[leaf-next_.9s_ease-in-out_forwards]" : "animate-[leaf-prev_.9s_ease-in-out_forwards]"}
                      onDone={() => setTurn(null)}
                    />
                </div>
              )}
            </>
          ) : (
            <>
              <div className="absolute inset-0 overflow-hidden rounded-lg shadow-2xl">{img(turn && !forward ? from : view)}</div>
              {turn && (
                <div key={`${turn.from}${turn.dir}`} className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]">
                  <Leaf
                    front={forward ? from : view}
                    side="right"
                    className={forward ? "animate-[page-out_.7s_ease-in-out_forwards]" : "animate-[page-in_.7s_ease-in-out_forwards]"}
                    onDone={() => setTurn(null)}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="book-toolbar flex w-full max-w-2xl items-center gap-1 rounded-full bg-black/35 px-2 py-1.5 text-white backdrop-blur">
        <button type="button" className={tool} onClick={() => setMenu(!menu)} aria-label="Contents menu" aria-expanded={menu}><List className="h-5 w-5" /></button>
        <button type="button" className={tool} onClick={() => go(-1)} disabled={view === 0} aria-label="Previous page"><ChevronLeft /></button>
        <input
          type="range" min={0} max={last} value={view}
          onChange={(e) => jump(pageOfView(Number(e.target.value)))}
          aria-label="Go to page"
          className="hidden min-w-0 flex-1 accent-gold sm:block"
        />
        <span className="min-w-0 sm:min-w-[4.5rem] flex-1 text-center sm:flex-none text-xs font-semibold tabular-nums" aria-live="polite">{label}</span>
        <button type="button" className={tool} onClick={() => go(1)} disabled={view === last} aria-label="Next page"><ChevronRight /></button>
        <a className={tool} href={brochure.page(shown[shown.length - 1])} target="_blank" rel="noopener" aria-label="Open this page full size"><ZoomIn className="h-4 w-4" /></a>
        <button type="button" className={tool} onClick={toggleSound} aria-label={muted ? "Turn page sound on" : "Mute page sound"} aria-pressed={muted}>
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          className={`${tool} hidden sm:grid`}
          onClick={() => (document.fullscreenElement ? document.exitFullscreen() : root.current?.requestFullscreen())}
          aria-label={full ? "Exit full screen" : "Full screen"}
        >
          {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
        <a className={tool} href={brochure.pdf} download aria-label="Download the brochure PDF"><Download className="h-4 w-4" /></a>
      </div>

      {menu && (
        <nav aria-label="Brochure contents" className="fixed inset-x-3 inset-y-4 z-[60] mx-auto max-w-3xl overflow-y-auto overscroll-contain rounded-2xl bg-white px-4 pb-4 text-ink shadow-[0_0_0_100vmax_rgb(0_0_0/0.55)] sm:px-6 sm:pb-6">
          <div className="sticky top-0 flex items-center justify-between bg-white py-3">
            <h2 className="text-xl">Contents</h2>
            <button type="button" onClick={() => setMenu(false)} aria-label="Close contents" className="grid h-10 w-10 place-items-center rounded-full hover:bg-mist"><X /></button>
          </div>
          {brochureMenu.map((section) => (
            <div key={section.title} className="mt-4">
              <h3 className="border-b border-ocean/20 pb-1 text-sm uppercase text-ocean">{section.title}</h3>
              <ul className="mt-2 grid grid-cols-2 gap-x-4 sm:grid-cols-3">
                {section.items.map((item) => (
                  <li key={item.page}>
                    <button
                      type="button"
                      onClick={() => {
                        jump(item.page - 1);
                        setMenu(false);
                      }}
                      aria-current={shown.includes(item.page - 1) ? "page" : undefined}
                      className="flex w-full items-baseline justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-mist aria-[current=page]:bg-mist aria-[current=page]:font-semibold aria-[current=page]:text-sunset"
                    >
                      <span>{item.name}</span>
                      <span className="text-xs tabular-nums text-slate-400">{item.page}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      )}
    </div>
  );
}
