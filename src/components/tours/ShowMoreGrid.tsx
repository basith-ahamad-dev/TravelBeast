"use client";

import { Children, useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/** Grid that shows the first few items and reveals the rest behind a "View more" button. */
export function ShowMoreGrid({ children, initial = 3, className }: { children: ReactNode; initial?: number; className?: string }) {
  const items = Children.toArray(children);
  const [all, setAll] = useState(false);

  // Links like #place-kandy must still land on a card that is hidden.
  useEffect(() => {
    const reveal = () => location.hash.startsWith("#place-") && setAll(true);
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  const hidden = items.length - initial;
  return (
    <>
      <ul className={className}>{all ? items : items.slice(0, initial)}</ul>
      {hidden > 0 && (
        <div className="mt-6 flex justify-center">
          <button type="button" className="btn btn-primary" aria-expanded={all} onClick={() => setAll((v) => !v)}>
            {all ? "Show fewer" : `View ${hidden} more`} <ChevronDown className={`h-4 w-4 transition ${all ? "rotate-180" : ""}`} />
          </button>
        </div>
      )}
    </>
  );
}
