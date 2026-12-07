"use client";

import { Select } from "@/components/ui/Select";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { MapPin } from "@/components/ui/ContactIcons";
import { distanceLabel, themes } from "@/data/places";
import { cn } from "@/lib/utils";

export type ExplorerPlace = { slug: string; name: string; province: string | null; km: number | null; themes: string[]; text: string; image: string | null };

const STEP = 12;

/** Search, filter and sort every destination. `?theme=Beach` preselects a theme. */
export function PlacesExplorer({ places, initialTheme = "" }: { places: ExplorerPlace[]; initialTheme?: string }) {
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState(initialTheme);
  const [province, setProvince] = useState("");
  const [sort, setSort] = useState("featured");
  const [shown, setShown] = useState(STEP);
  useEffect(() => setShown(STEP), [q, theme, province, sort]);

  const provinces = [...new Set(places.map((p) => p.province).filter(Boolean) as string[])].sort();
  const needle = q.trim().toLowerCase();
  const found = places.filter(
    (p) =>
      (!theme || p.themes.includes(theme)) &&
      (!province || p.province === province) &&
      (!needle || `${p.name} ${p.province} ${p.text}`.toLowerCase().includes(needle)),
  );
  if (sort === "name") found.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "near") found.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter by theme">
        {["", ...themes].map((t) => (
          <button key={t || "all"} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)}
            className={cn("rounded-full border px-4 py-2 text-sm font-semibold transition", theme === t ? "border-deep bg-deep text-white" : "border-ocean/30 bg-white text-deep hover:bg-mist")}>
            {t || "All"}
          </button>
        ))}
      </div>
      <div className="mx-auto mt-5 grid max-w-3xl gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
        <label className="relative">
          <span className="sr-only">Search destinations</span>
          <Search aria-hidden className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="search" className="input pl-11!" placeholder="Search a place…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <Select className="input" aria-label="Province" value={province} onChange={(e) => setProvince(e.target.value)}>
          <option value="">All provinces</option>
          {provinces.map((p) => <option key={p}>{p}</option>)}
        </Select>
        <Select className="input" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Featured first</option>
          <option value="near">Nearest to Colombo</option>
          <option value="name">Name A–Z</option>
        </Select>
      </div>
      <p className="mt-5 text-center text-sm text-slate-500" role="status">{found.length} destination{found.length === 1 ? "" : "s"}</p>

      {found.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-mist p-12 text-center text-slate-600">No places match. Try another theme or province.</p>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {found.slice(0, shown).map((p) => (
            <li key={p.slug}>
              <Link href={`/destinations/${p.slug}`} className="group relative block h-[360px] overflow-hidden rounded-2xl bg-deep">
                {p.image && <Image src={p.image} alt={p.name} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                {p.km !== null && <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-deep">{distanceLabel(p.km)}</span>}
                <span className="absolute inset-x-5 bottom-5 text-white">
                  {p.province && <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-gold"><MapPin aria-hidden className="h-3.5 w-3.5" />{p.province}</span>}
                  <span className="mt-1 block font-display text-[30px] font-extrabold uppercase leading-none">{p.name}</span>
                  <span className="mt-2 line-clamp-2 text-sm text-white/85">{p.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {found.length > shown && (
        <div className="mt-10 text-center">
          <button type="button" className="btn-blue" onClick={() => setShown((n) => n + STEP)}>Show more places</button>
        </div>
      )}
    </div>
  );
}
