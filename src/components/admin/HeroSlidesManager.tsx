"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { api } from "@/lib/client";
import { ImageUploader, type UploadedImage } from "@/components/admin/ImageUploader";
import { Notice } from "@/components/admin/ui";
import { useFocusMap } from "@/components/admin/FocusPicker";
import { HERO_MAX, heroSlides } from "@/data/site-photos";
import type { FocusMap } from "@/data/photo-focus";

const builtIn = heroSlides({ sitePhotos: {} }).map((s) => s.src);

/** The photos that rotate at the top of the home page. Every change saves immediately. */
export function HeroSlidesManager({ initial, isDefault, focus: initialFocus }: { initial: string[]; isDefault: boolean; focus: FocusMap }) {
  const router = useRouter();
  const [focus, saveFocus] = useFocusMap(initialFocus);
  // keep the uploader's metadata so a photo removed right after upload is also deleted from storage
  const [images, setImages] = useState<UploadedImage[]>(initial.map((url) => ({ url })));
  const [custom, setCustom] = useState(!isDefault);
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);

  async function save(next: UploadedImage[]) {
    setMessage(null);
    const previous = images;
    const shown = next.length ? next : builtIn.map((url) => ({ url }));
    setImages(shown);
    const r = await api("/api/site-photos", "PUT", { heroSlides: next.map((i) => i.url) });
    if (!r.ok) {
      setImages(previous);
      return setMessage({ kind: "error", text: r.data.error ?? "Could not save" });
    }
    setCustom(next.length > 0);
    setMessage({ kind: "success", text: next.length ? "Saved. The slider is updated." : "Default photos restored." });
    router.refresh();
  }

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg">Home page slider</h2>
      <div className="card space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-slate-600">{images.length} of {HERO_MAX} photos</p>
          <span className="badge bg-slate-100 text-slate-600">{custom ? "Your photos" : "Default"}</span>
        </div>
        <ImageUploader size="1920 × 1080 px (16:9 landscape)" multiple max={HERO_MAX} value={images} onChange={save} focus={focus} onFocus={saveFocus} hint="Photos show in this order. Use “Make first” to choose the opening photo. Use the target button on a photo to mark the person or main subject, so phones keep it in view. Wide landscape photos work best." />
        {custom && (
          <button type="button" onClick={() => save([])} className="btn-outline btn-sm">
            <RotateCcw className="h-4 w-4" /> Use default photos
          </button>
        )}
        {message && <Notice kind={message.kind}>{message.text}</Notice>}
      </div>
    </section>
  );
}
