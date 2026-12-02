"use client";

import { useState } from "react";
import { TourCard, type TourCardData } from "@/components/tours/TourCard";
import { cn } from "@/lib/utils";

type Sorter = (a: TourCardData, b: TourCardData) => number;
const sorts: Record<string, [string, Sorter]> = {
  popular: ["Most popular", (a, b) => b.popularity - a.popularity],
  priceLow: ["Price: low to high", (a, b) => (a.from ?? Infinity) - (b.from ?? Infinity)],
  priceHigh: ["Price: high to low", (a, b) => (b.from ?? 0) - (a.from ?? 0)],
  short: ["Duration: shortest first", (a, b) => a.days - b.days],
  long: ["Duration: longest first", (a, b) => b.days - a.days],
};

export function TourExplorer({ tours, categories }: { tours: TourCardData[]; categories: { slug: string; name: string }[] }) {
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("popular");
  const shown = tours.filter((t) => !category || t.category.slug === category).sort(sorts[sort][1]);

  return (
    <>
      <div className="rounded-2xl bg-mist p-4">
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter by category">
        {[{ slug: "", name: "All Packages" }, ...categories].map((c) => (
          <button
            key={c.slug}
            type="button"
            aria-pressed={category === c.slug}
            onClick={() => setCategory(c.slug)}
            className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", category === c.slug ? "bg-ocean text-white shadow" : "bg-white ring-1 ring-slate-200 hover:ring-ocean")}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <p className="text-sm text-slate-600" role="status">{shown.length} package{shown.length === 1 ? "" : "s"}</p>
        <label className="flex items-center gap-2 text-sm font-medium">
          Sort by
          <select className="input !w-auto !py-2" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(sorts).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
      </div>
      </div>
      {shown.length ? (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t, i) => <li key={t.slug}><TourCard t={t} index={i} /></li>)}
        </ul>
      ) : (
        <p className="card mt-6 p-10 text-center text-slate-600">No packages in this category yet. Send us a custom tour request below.</p>
      )}
    </>
  );
}
