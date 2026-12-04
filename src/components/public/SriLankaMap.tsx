"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { MapPin } from "@/components/ui/ContactIcons";
import { googleMapsUrl, mapImage, mapLocations, regions, type MapLocation, type Region } from "@/data/sri-lanka-map";

/* Brand colours for this component */
const ORANGE = "#F04418";
const OCEAN = "#12649A";
const DEEP = "#07558A";

const CARD_W = 270;
const THUMB_H = 115;
const EDGE = 8; // keep the card at least this far from the map and screen edges
const HEADER_H = 110; // sticky header height the card must not slide under

type Placement = { above: boolean; dx: number };
type Point = { top: number; left: number };

const percent = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
const coordText = (p: Point) => `{ top: "${p.top.toFixed(1)}%", left: "${p.left.toFixed(1)}%" }`;

export function SriLankaMap({ locations = mapLocations }: { locations?: MapLocation[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [placement, setPlacement] = useState<Placement>({ above: true, dx: 0 });
  const [region, setRegion] = useState<Region | null>(null);
  // ?calibrate=true: click the map or drag pins to read their coordinates
  const [calibrate, setCalibrate] = useState(false);
  const [moved, setMoved] = useState<Record<string, Point>>({});
  const [copied, setCopied] = useState("");
  const dragging = useRef<string | null>(null);
  useEffect(() => setCalibrate(new URLSearchParams(window.location.search).get("calibrate") === "true"), []);
  // card photos load only once their pin has been opened
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  if (activeId && !seen.has(activeId)) setSeen(new Set(seen).add(activeId));
  const placed = locations.map((l) => ({ ...l, ...moved[l.id] }));
  const visible = region ? placed.filter((l) => l.region === region) : placed;

  const pointAt = (e: { clientX: number; clientY: number }): Point => {
    const r = mapRef.current!.getBoundingClientRect();
    return { top: percent(((e.clientY - r.top) / r.height) * 100), left: percent(((e.clientX - r.left) / r.width) * 100) };
  };
  const copy = (text: string) => {
    console.log(text);
    setCopied(text);
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  const mapRef = useRef<HTMLDivElement>(null);
  const anchorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  // pins drop in once the map scrolls into view
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(mapRef.current!);
    return () => io.disconnect();
  }, []);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastPointer = useRef<string>("mouse");

  const open = useCallback((id: string) => {
    clearTimeout(closeTimer.current);
    setActiveId(id);
  }, []);
  const scheduleClose = useCallback((id: string) => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveId((cur) => (cur === id ? null : cur)), 180);
  }, []);

  /** Smart edge detection: flip below the pin near the top, and slide sideways near the left/right edges. */
  const place = useCallback((id: string) => {
    const anchor = anchorRefs.current[id];
    const card = cardRefs.current[id];
    if (!anchor || !card) return;
    const a = anchor.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const cardW = Math.min(CARD_W, vw - EDGE * 2);
    const cardH = card.offsetHeight || 290;
    const map = mapRef.current?.getBoundingClientRect();
    const mapTop = map?.top ?? 0;
    const minLeft = Math.max(map?.left ?? 0, 0) + EDGE;
    const maxLeft = Math.min(map?.right ?? vw, vw) - EDGE - cardW;
    const roomAbove = a.top - Math.max(mapTop, HEADER_H);
    const roomBelow = window.innerHeight - a.bottom;
    // above when it fits; otherwise flip below if that side has more room
    const above = roomAbove >= cardH + 16 || roomAbove > roomBelow;
    const desiredLeft = Math.min(Math.max(a.left + a.width / 2 - cardW / 2, minLeft), maxLeft);
    const dx = Math.round(desiredLeft - a.left);
    setPlacement((p) => (p.above === above && p.dx === dx ? p : { above, dx }));
  }, []);

  useLayoutEffect(() => {
    if (!activeId) return;
    place(activeId);
    const onMove = () => place(activeId);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, { passive: true });
    return () => {
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove);
    };
  }, [activeId, place]);

  // tap/click outside closes the open card; Escape too
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element | null)?.closest?.("[data-map-pin]")) setActiveId(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveId(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      clearTimeout(closeTimer.current);
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1360px]">
      <div role="group" aria-label="Show places by region" className="mb-6 flex flex-wrap justify-center gap-2">
        {[["", "All"] as const, ...regions].map(([id, label]) => {
          const selected = (region ?? "") === id;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setRegion(id || null);
                setActiveId(null);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors sm:text-sm ${selected ? "border-[#12649A] bg-[#12649A] text-white" : "border-[#12649A]/30 bg-white text-[#07558A] hover:border-[#12649A]"}`}
            >
              {label} ({id ? locations.filter((l) => l.region === id).length : locations.length})
            </button>
          );
        })}
      </div>
      {calibrate && (
        <div className="mb-3 flex flex-wrap items-center justify-center gap-3 text-sm" role="status">
          <span>Pin calibration: click the map or drag a pin. Coordinates are copied.</span>
          <button type="button" className="btn-blue btn-sm" onClick={() => copy(placed.map((l) => `  "${l.id}": ["${l.region}", ${l.top.toFixed(1)}, ${l.left.toFixed(1)}],`).join("\n"))}>
            Copy all
          </button>
          {copied && <code className="max-h-24 overflow-auto whitespace-pre rounded bg-white px-2 py-1 text-xs">{copied}</code>}
        </div>
      )}
      <div
        ref={mapRef}
        className={`relative -ml-[11%] w-[118%] max-w-none sm:ml-0 sm:w-full ${calibrate ? "cursor-crosshair" : ""}`}
        onClick={(e) => calibrate && !(e.target as Element).closest("[data-map-pin]") && copy(coordText(pointAt(e)))}
      >
        {/* the artwork's background is pure white, the same as the section */}
        <Image
          src={mapImage.src}
          alt={mapImage.alt}
          width={mapImage.width}
          height={mapImage.height}
          sizes="(min-width:1360px) 1360px, 118vw"
          quality={90}
          className="block h-auto w-full select-none"
          draggable={false}
        />

        {visible.map((loc, i) => {
          const active = activeId === loc.id;
          const shown = active && !calibrate;
          const { above, dx } = placement;
          return (
            <div
              key={loc.id}
              data-map-pin
              className="absolute h-0 w-0"
              style={{ top: `${loc.top}%`, left: `${loc.left}%`, zIndex: active ? 50 : 10 }}
              onPointerEnter={(e) => {
                lastPointer.current = e.pointerType;
                if (e.pointerType === "mouse" && !calibrate) open(loc.id);
              }}
              onPointerLeave={(e) => e.pointerType === "mouse" && scheduleClose(loc.id)}
              onFocus={(e) => {
                if ((e.target as HTMLElement).matches(":focus-visible")) open(loc.id);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) scheduleClose(loc.id);
              }}
            >
              <div
                ref={(el) => {
                  anchorRefs.current[loc.id] = el;
                }}
                className="absolute left-0 top-0 h-6 w-6 -translate-x-1/2 -translate-y-1/2"
              >
                <button
                  type="button"
                  aria-expanded={shown}
                  aria-label={`${loc.name}: show details`}
                  onPointerDown={(e) => {
                    lastPointer.current = e.pointerType;
                    if (!calibrate) return;
                    dragging.current = loc.id;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (dragging.current !== loc.id) return;
                    const point = pointAt(e);
                    setMoved((m) => ({ ...m, [loc.id]: point }));
                  }}
                  onPointerUp={(e) => {
                    if (dragging.current !== loc.id) return;
                    dragging.current = null;
                    copy(`${loc.id}: ${coordText(pointAt(e))}`);
                  }}
                  onClick={() => {
                    if (calibrate) return;
                    if (lastPointer.current === "mouse") open(loc.id);
                    else setActiveId((cur) => (cur === loc.id ? null : loc.id)); // tap / keyboard toggles
                  }}
                  style={{ animationDelay: `${Math.round(loc.top * 12)}ms` }} // north first
                  className={`${inView ? "map-pin-drop" : "opacity-0"} relative grid h-6 w-6 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#12649A] focus-visible:ring-offset-2 ${calibrate ? "cursor-grab touch-none" : ""}`}
                >
                  {/* ripple on the ground under the pin, then the bouncing pin beside the place name */}
                  {!calibrate && <span aria-hidden className="map-pin-pulse absolute bottom-0 h-2.5 w-2.5 rounded-full sm:h-4 sm:w-4" style={{ background: active ? OCEAN : ORANGE, animationDelay: `${(i % 7) * 0.3}s` }} />}
                  <span aria-hidden className={`relative block ${calibrate ? "" : "map-pin-bounce"}`} style={{ animationDelay: `${(i % 7) * 0.3}s` }}>
                    <svg viewBox="0 0 24 32" className="block h-3 w-[9px] origin-bottom drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)] transition-transform duration-200 md:h-[22px] md:w-[17px] xl:h-8 xl:w-6" style={{ transform: active ? "scale(1.35)" : undefined }}>
                      <path d="M12 1C5.9 1 1 5.8 1 11.8 1 20 12 31 12 31s11-11 11-19.2C23 5.8 18.1 1 12 1z" fill={active ? OCEAN : ORANGE} stroke="#fff" strokeWidth="2" />
                      <circle cx="12" cy="12" r="4.2" fill="#fff" />
                    </svg>
                  </span>
                </button>

                {/* hover card (stays mounted so it can fade/slide; the padding bridges the gap to the pin) */}
                <div
                  className={`absolute w-[270px] max-w-[calc(100vw-16px)] transition duration-200 ease-out ${above ? "bottom-full pb-2" : "top-full pt-2"} ${shown ? "visible translate-y-0 opacity-100" : `pointer-events-none invisible opacity-0 ${above ? "translate-y-2" : "-translate-y-2"}`}`}
                  style={{ left: dx }}
                >
                  <div
                    ref={(el) => {
                      cardRefs.current[loc.id] = el;
                    }}
                    role="dialog"
                    aria-label={loc.name}
                    className="overflow-hidden rounded-[14px] bg-white/[0.97] text-left backdrop-blur-[10px]"
                    style={{ boxShadow: "0 14px 32px rgba(7,85,138,0.2)" }}
                  >
                    <div className="w-full bg-[#35B7E5]/15" style={{ height: THUMB_H }}>
                      {seen.has(loc.id) && <Image src={loc.thumbnail} alt="" width={CARD_W} height={THUMB_H} className="h-full w-full object-cover" />}
                    </div>
                    <div className="p-3.5">
                      <span className="mb-1.5 inline-block rounded-full bg-[#35B7E5]/15 px-2.5 py-0.5 text-[11px] font-semibold" style={{ color: DEEP }}>
                        {regions.find(([id]) => id === loc.region)?.[1]}
                      </span>
                      <h3 className="text-[17px] font-bold leading-snug" style={{ color: DEEP }}>{loc.name}</h3>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-slate-600">{loc.description}</p>
                      {loc.rating != null && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-[13px]">
                          <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold" style={{ background: "#fff6d6", color: "#7a5a00" }}>
                            <Star className="h-3.5 w-3.5" style={{ fill: "#FFC928", color: "#FFC928" }} aria-hidden /> {loc.rating.toFixed(1)}
                          </span>
                          {loc.reviews != null && <span className="text-slate-500">({loc.reviews} reviews)</span>}
                        </div>
                      )}
                      <Link
                        href={loc.url}
                        className="mt-3 block w-full rounded-full px-4 py-2.5 text-center text-sm font-semibold text-slate-900 transition-colors duration-200 hover:!bg-[#F04418] hover:text-white focus-visible:!bg-[#F04418] focus-visible:text-white"
                        style={{ background: "#FFC928" }}
                      >
                        Explore {loc.name.split(",")[0].replace(/\s*\(.*\)/, "")}
                      </Link>
                      <a
                        href={googleMapsUrl(loc)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:!border-[#07558A] hover:!bg-[#07558A]"
                        style={{ background: OCEAN, borderColor: OCEAN }}
                      >
                        <MapPin className="h-4 w-4" aria-hidden /> View on Google Maps
                      </a>
                    </div>
                  </div>
                  {/* little pointer toward the pin */}
                  <span
                    aria-hidden
                    className={`absolute h-3 w-3 rotate-45 bg-white ${above ? "bottom-[2px]" : "top-[2px]"}`}
                    style={{ left: 12 - dx - 6, boxShadow: above ? "3px 3px 6px rgba(9,77,119,0.08)" : "-3px -3px 6px rgba(9,77,119,0.08)" }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
