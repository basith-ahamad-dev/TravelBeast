"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { api } from "@/lib/client";
import { ImageUploader, type UploadedImage } from "@/components/admin/ImageUploader";
import { Notice } from "@/components/admin/ui";
import { useFocusMap } from "@/components/admin/FocusPicker";
import { sitePhotoSlots, type SitePhotoKey } from "@/data/site-photos";
import type { FocusMap } from "@/data/photo-focus";

type Slot = (typeof sitePhotoSlots)[number];

export function SitePhotosManager({ initial, focus: initialFocus }: { initial: Partial<Record<SitePhotoKey, string>>; focus: FocusMap }) {
  const [focus, saveFocus] = useFocusMap(initialFocus);
  const groups = [...new Set(sitePhotoSlots.map((s) => s.group))];
  return (
    <div className="space-y-8">
      {groups.map((g) => (
        <section key={g}>
          <h2 className="mb-3 text-lg">{g}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {sitePhotoSlots.filter((s) => s.group === g).map((s) => <PhotoSlot key={s.key} slot={s} initial={initial[s.key]} focus={focus} onFocus={saveFocus} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

function PhotoSlot({ slot, initial, focus, onFocus }: { slot: Slot; initial?: string; focus: FocusMap; onFocus: (url: string, point: string) => Promise<boolean> }) {
  const router = useRouter();
  const [custom, setCustom] = useState(initial ?? "");
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);

  async function save(url: string) {
    setMessage(null);
    const r = await api("/api/site-photos", "PUT", { key: slot.key, url });
    if (!r.ok) return setMessage({ kind: "error", text: r.data.error ?? "Could not save" });
    setCustom(url);
    setMessage({ kind: "success", text: url ? "Saved. The new photo is live." : "Default photo restored." });
    router.refresh();
  }

  const value: UploadedImage[] = [{ url: custom || slot.fallback }];

  return (
    <div className="card space-y-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base">{slot.label}</h3>
        <span className="badge bg-slate-100 text-slate-600">{custom ? "Your photo" : "Default"}</span>
      </div>
      {/* the remove button on the preview means "back to default" */}
      <ImageUploader size={`${slot.size}. JPG, PNG or WebP, under 1 MB for fast loading.`} value={value} focus={focus} onFocus={onFocus} onChange={(v) => save(v[0]?.url === slot.fallback ? "" : (v[0]?.url ?? ""))} />
      {custom && (
        <button type="button" onClick={() => save("")} className="btn-outline btn-sm">
          <RotateCcw className="h-4 w-4" /> Use default
        </button>
      )}
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
    </div>
  );
}
