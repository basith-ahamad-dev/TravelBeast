"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type MapStop = { name: string; lat: number; lng: number };

/** Every tour starts and ends here (airport pickup and drop-off). */
export const COLOMBO: MapStop = { name: "Colombo", lat: 6.9271, lng: 79.8612 };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const pin = (label: string, bg: string, w: number) =>
  `<span style="display:grid;place-items:center;width:${w}px;height:30px;border-radius:15px;background:${bg};color:#fff;font:700 12px sans-serif;white-space:nowrap;border:2px solid #fff;box-shadow:0 2px 6px #0006">${label}</span>`;
/** Hub pin: a compact flag badge sized to its text, centred on the point whatever its width. */
const hubPin = (label: string) =>
  `<span style="position:absolute;left:0;top:0;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px 0 7px;border-radius:13px;background:#096898;color:#fff;font:600 10.5px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.3)">` +
  `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22V4"/><path d="M4 4h13l-2.5 4L17 12H4" fill="currentColor"/></svg>${label}</span>`;

/**
 * OpenStreetMap with numbered pins in itinerary order, starting and ending at the hub
 * (Colombo). The dashed line shows order only, not the road.
 */
export function TourMap({ stops, hub = COLOMBO }: { stops: MapStop[]; hub?: MapStop }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let gone = false;
    import("leaflet").then((L) => {
      if (gone || !el.current) return;
      map = L.map(el.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(map);
      // the hub is drawn once as start/end, so drop it from the visiting stops
      const visits = stops.filter((s) => s.name.trim().toLowerCase() !== hub.name.toLowerCase());
      const at = (s: MapStop) => [s.lat, s.lng] as [number, number];
      const loop = [at(hub), ...visits.map(at), at(hub)];
      L.polyline(loop, { color: "#096898", weight: 3, dashArray: "6 8" }).addTo(map);
      L.marker(at(hub), { icon: L.divIcon({ className: "", iconSize: [0, 0], iconAnchor: [0, 0], html: hubPin("Start / End") }), title: `${hub.name} (start and end)`, alt: hub.name, zIndexOffset: 1000 })
        .bindTooltip(esc(`${hub.name}: start and end`), { direction: "top", offset: [0, -14] })
        .addTo(map);
      visits.forEach((s, i) => {
        const icon = L.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 15], html: pin(String(i + 1), "#f93904", 30) });
        L.marker(at(s), { icon, title: s.name, alt: s.name }).bindTooltip(esc(s.name), { direction: "top", offset: [0, -14] }).addTo(map!);
      });
      map.fitBounds(loop, { padding: [40, 40], maxZoom: 10 });
    });
    return () => {
      gone = true;
      map?.remove();
    };
  }, [stops, hub]);

  return <div ref={el} className="relative z-0 h-[360px] w-full overflow-hidden rounded-2xl bg-mist ring-1 ring-black/10 sm:h-[460px]" role="region" aria-label="Map of tour route, starting and ending in Colombo" />;
}
