"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Modal } from "@/components/admin/Modal";
import { api } from "@/lib/client";
import { focusPosition, type FocusMap } from "@/data/photo-focus";

// the shapes the site crops photos to, so the admin sees what visitors will see
const previews = [
  { label: "Phone", className: "aspect-[9/16] w-[96px]" },
  { label: "Page banner", className: "aspect-[3/1] flex-1 min-w-[180px]" },
  { label: "Computer", className: "aspect-[16/7] flex-1 min-w-[140px]" },
];

/** Click the person or main subject of a photo; the site then keeps that spot in view on every screen. */
export function FocusPicker({ url, initial, onSave, onClose }: {
  url: string;
  /** "x y" in percent, or undefined for the default framing */
  initial?: string;
  onSave: (point: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const [point, setPoint] = useState(initial ?? "50 50");
  const [saving, setSaving] = useState(false);
  const [x, y] = point.split(" ").map(Number);
  const position = focusPosition(point);

  function pick(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
    const py = Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)));
    setPoint(`${px} ${py}`);
  }

  // arrow keys move the point for keyboard users
  function nudge(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 10 : 2;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    const clamp = (n: number) => Math.min(100, Math.max(0, n));
    setPoint(`${clamp(x + d[0])} ${clamp(y + d[1])}`);
  }

  async function save(p: string) {
    setSaving(true);
    if (await onSave(p)) onClose();
    else setSaving(false);
  }

  return (
    <Modal title="Adjust photo framing" onClose={onClose}>
      <p className="mb-3 text-sm text-slate-600">Click the person or the main subject. Phones and wide banners show only part of the photo, so this spot is always kept in view.</p>
      <button type="button" onClick={pick} onKeyDown={nudge} aria-label={`Focus point at ${x}% across, ${y}% down. Click the photo or use the arrow keys to move it.`} className="relative block w-full cursor-crosshair overflow-hidden rounded-xl bg-slate-100 focus-visible:outline-2 focus-visible:outline-ocean">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="" className="block h-auto w-full select-none" draggable={false} />
        <span aria-hidden className="pointer-events-none absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_2px_rgba(0,0,0,0.5)]" style={{ left: `${x}%`, top: `${y}%` }}>
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
        </span>
      </button>

      <p className="mb-2 mt-4 text-sm font-semibold text-ink">How it will look</p>
      <div className="flex flex-wrap items-end gap-3">
        {previews.map((p) => (
          <figure key={p.label} className={p.className}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full rounded-lg object-cover ring-1 ring-black/10" style={{ objectPosition: position }} />
            <figcaption className="mt-1 text-center text-xs text-slate-500">{p.label}</figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        {initial && (
          <button type="button" disabled={saving} onClick={() => save("")} className="btn-outline btn-sm mr-auto">Reset to centre</button>
        )}
        <button type="button" disabled={saving} onClick={onClose} className="btn-outline btn-sm">Cancel</button>
        <button type="button" disabled={saving} onClick={() => save(point)} className="btn-primary btn-sm">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save framing
        </button>
      </div>
    </Modal>
  );
}

/** Focus points for the site photos page, saved straight away. */
export function useFocusMap(initial: FocusMap) {
  const router = useRouter();
  const [focus, setFocus] = useState(initial);
  async function save(url: string, point: string) {
    const r = await api("/api/site-photos", "PUT", { focus: { url, point } });
    if (!r.ok) {
      alert(r.data.error ?? "Could not save the framing");
      return false;
    }
    setFocus((f) => {
      const next = { ...f };
      if (point) next[url] = point;
      else delete next[url];
      return next;
    });
    router.refresh();
    return true;
  }
  return [focus, save] as const;
}
