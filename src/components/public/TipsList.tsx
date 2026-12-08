"use client";

import { useState } from "react";

/** Bulleted list that shows the first few items and a "View more" toggle for the rest. */
export function TipsList({ items, initial = 2 }: { items: string[]; initial?: number }) {
  const [open, setOpen] = useState(false);
  const shown = open ? items : items.slice(0, initial);
  return (
    <>
      <ul className="mt-1 space-y-1 text-[13px] leading-snug text-slate-600">
        {shown.map((t, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ocean" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
      {items.length > initial && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-2 text-[13px] font-semibold text-ocean hover:underline"
        >
          {open ? "View less" : `View more (${items.length - initial})`}
        </button>
      )}
    </>
  );
}
