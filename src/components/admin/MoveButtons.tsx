"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { api } from "@/lib/client";

/** Up/down arrows that move an item one place in the public display order. */
export function MoveButtons({ type, id, label, first, last }: { type: "destination" | "tour"; id: string; label: string; first: boolean; last: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function move(dir: "up" | "down") {
    setBusy(true);
    await api("/api/reorder", "POST", { type, id, dir });
    setBusy(false);
    router.refresh();
  }
  const cls = "grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-mist hover:text-ocean disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="flex flex-col">
      <button type="button" className={cls} disabled={busy || first} onClick={() => move("up")} aria-label={`Move ${label} up`}><ChevronUp className="h-4 w-4" /></button>
      <button type="button" className={cls} disabled={busy || last} onClick={() => move("down")} aria-label={`Move ${label} down`}><ChevronDown className="h-4 w-4" /></button>
    </div>
  );
}
