"use client";

import { useEffect, useRef } from "react";
import { mapImage, type MapLocation } from "@/data/sri-lanka-map";

/** Order the van visits the pins; it ends back where it started. */
const STOPS = ["colombo", "lotus-tower", "jaffna", "anuradhapura", "sigiriya", "polonnaruwa", "kandy", "nuwara-eliya", "ella", "yala", "mirissa", "galle"];

const SPEED = 140; // map-image pixels per second
const VAN = 130; // van size in map-image pixels

/** Smooth closed curve (Catmull-Rom) through the points. */
function loopPath(p: [number, number][]) {
  const at = (i: number) => p[(i + p.length) % p.length];
  const segments = p.map((_, i) => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `C ${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - b[0]) / 6} ${c[1] - (d[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  });
  return `M ${p[0][0]} ${p[0][1]} ${segments.join(" ")} Z`;
}

/** Road overlay on the map with the van driving round it. `paused` holds the van while a pin card is open. */
export function MapRoute({ locations, paused }: { locations: MapLocation[]; paused: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const vanRef = useRef<SVGGElement>(null);
  const distance = useRef(0);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const points = STOPS.flatMap((id) => {
    const l = locations.find((x) => x.id === id);
    return l ? [[(l.left / 100) * mapImage.width, (l.top / 100) * mapImage.height] as [number, number]] : [];
  });
  const d = points.length > 2 ? loopPath(points) : "";

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    const van = vanRef.current;
    if (!svg || !path || !van) return;

    const total = path.getTotalLength();
    let facing = 1;
    const draw = () => {
      const here = path.getPointAtLength(distance.current);
      const ahead = path.getPointAtLength((distance.current + 12) % total);
      // The van is a side view facing right: mirror it when heading left, keep it upright.
      if (Math.abs(ahead.x - here.x) > 3) facing = ahead.x > here.x ? 1 : -1;
      van.setAttribute("transform", `translate(${here.x} ${here.y}) scale(${facing} 1)`);
    };
    draw();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = 0;
    const step = (now: number) => {
      if (last && !pausedRef.current) {
        distance.current = (distance.current + (Math.min(now - last, 100) / 1000) * SPEED) % total;
        draw();
      }
      last = now;
      frame = requestAnimationFrame(step);
    };
    // Only animate while the map is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(step);
    });
    observer.observe(svg);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [d]);

  if (!d) return null;

  // Two layers: the road stays under the pins, the van drives over them (open pin cards still sit on top).
  const viewBox = `0 0 ${mapImage.width} ${mapImage.height}`;
  const layer = "pointer-events-none absolute inset-0 h-full w-full";
  return (
    <>
      <svg aria-hidden viewBox={viewBox} className={layer}>
        <path ref={pathRef} d={d} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.85} />
        <path d={d} fill="none" stroke="#30343b" strokeWidth={6} strokeDasharray="18 20" strokeLinecap="round" />
      </svg>
      <svg ref={svgRef} aria-hidden viewBox={viewBox} className={`${layer} z-20`}>
        <g ref={vanRef}>
          {/* wheels (about 92% down the artwork) sit on the road */}
          <image href="/van.png" width={VAN} height={VAN} x={-VAN / 2} y={-VAN * 0.92} />
        </g>
      </svg>
    </>
  );
}
