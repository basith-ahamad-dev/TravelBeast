"use client";

import { useEffect, useState } from "react";

/** "On this page" index that highlights the section currently being read. */
export function LegalToc({ items }: { items: { id: string; n: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const update = () => {
      // The active section is the last one whose top has scrolled past the header offset.
      const line = 140;
      let current = items[0]?.id ?? "";
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= line) current = it.id;
      }
      // At the very bottom of the page, force the last section active.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = items[items.length - 1]?.id ?? current;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return (
    <ol className="mt-3 max-h-[360px] space-y-1 overflow-y-auto border-l-2 border-slate-100 pr-1 text-sm">
      {items.map((it) => {
        const on = it.id === active;
        return (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              aria-current={on ? "true" : undefined}
              className={`-ml-0.5 block rounded-r-md border-l-2 py-1.5 pl-3 transition ${
                on
                  ? "border-ocean bg-ocean/10 font-semibold text-ocean"
                  : "border-transparent text-slate-600 hover:border-ocean hover:text-ocean"
              }`}
            >
              <span className="mr-1.5 font-bold text-ocean">{it.n}</span>
              {it.title}
            </a>
          </li>
        );
      })}
    </ol>
  );
}
