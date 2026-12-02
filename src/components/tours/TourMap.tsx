"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type MapStop = { name: string; lat: number; lng: number };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** OpenStreetMap with numbered pins in itinerary order. The dashed line shows order only, not the road. */
export function TourMap({ stops }: { stops: MapStop[] }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let gone = false;
    import("leaflet").then((L) => {
      if (gone || !el.current || !stops.length) return;
      map = L.map(el.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(map);
      const points = stops.map((s) => [s.lat, s.lng] as [number, number]);
      L.polyline(points, { color: "#096898", weight: 3, dashArray: "6 8" }).addTo(map);
      stops.forEach((s, i) => {
        const icon = L.divIcon({
          className: "",
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          html: `<span style="display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#f93904;color:#fff;font:700 13px sans-serif;border:2px solid #fff;box-shadow:0 2px 6px #0006">${i + 1}</span>`,
        });
        L.marker(points[i], { icon, title: s.name, alt: s.name }).bindTooltip(esc(s.name), { direction: "top", offset: [0, -14] }).addTo(map!);
      });
      map.fitBounds(points, { padding: [40, 40], maxZoom: 10 });
    });
    return () => {
      gone = true;
      map?.remove();
    };
  }, [stops]);

  return <div ref={el} className="relative z-0 h-[360px] w-full overflow-hidden rounded-2xl bg-mist ring-1 ring-black/10 sm:h-[460px]" role="region" aria-label="Map of tour destinations" />;
}
