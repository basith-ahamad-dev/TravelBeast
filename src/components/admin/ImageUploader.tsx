"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { Crosshair, Loader2, X, Star } from "lucide-react";
import { api } from "@/lib/client";
import { cn } from "@/lib/utils";
import { FocusPicker } from "@/components/admin/FocusPicker";
import { focusPosition, type FocusMap } from "@/data/photo-focus";

export type UploadedImage = {
  url: string;
  publicId?: string | null;
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
  alt?: string | null;
};

const MAX_PICK_BYTES = 25 * 1024 * 1024; // largest original you can pick; it is shrunk before upload
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // the host rejects request bodies over ~4.5 MB
const SHRINK_ABOVE = 1024 * 1024; // photos over 1 MB are resized for fast loading
const MAX_EDGE = 2400;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

function fmtBytes(n: number) {
  return n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

/** Shows "W × H px" and file size for an already-saved image, read from the file itself. */
export function ImageSizeLabel({ url, className = "" }: { url: string; className?: string }) {
  const [dim, setDim] = useState("");
  const [bytes, setBytes] = useState(0);
  useEffect(() => {
    let alive = true;
    const im = new window.Image();
    im.onload = () => { if (alive) setDim(`${im.naturalWidth} × ${im.naturalHeight} px`); };
    im.src = url;
    fetch(url, { method: "HEAD" })
      .then(async (r) => {
        let n = Number(r.headers.get("content-length"));
        if (!n) n = (await (await fetch(url)).blob()).size;
        if (alive && n) setBytes(n);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [url]);
  if (!dim && !bytes) return null;
  return <p className={`text-[11px] font-medium text-slate-600 ${className}`}>{dim}{dim && bytes ? " · " : ""}{bytes ? fmtBytes(bytes) : ""}</p>;
}

/** Resizes a big photo in the browser (longest side 2400px) so it uploads fast and loads fast. */
async function shrink(f: File): Promise<File> {
  if (f.size <= SHRINK_ABOVE) return f;
  try {
    const bmp = await createImageBitmap(f);
    const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const type = f.type === "image/jpeg" ? "image/jpeg" : "image/webp"; // PNG becomes WebP, keeps transparency
    for (const q of [0.85, 0.75, 0.65]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, q));
      if (blob && blob.size < f.size && (blob.size <= MAX_UPLOAD_BYTES || q === 0.65)) {
        const ext = type === "image/jpeg" ? "jpg" : "webp";
        return new File([blob], f.name.replace(/\.[^.]+$/, "") + "." + ext, { type });
      }
    }
  } catch {}
  return f;
}

/**
 * Multi/single image uploader with previews. Uploads immediately to /api/upload
 * and reports the stored metadata via onChange. Images uploaded in this session
 * but removed before saving are deleted from storage right away.
 */
export function ImageUploader({
  value,
  onChange,
  multiple = false,
  max = 12,
  label,
  hint,
  size,
  focus,
  onFocus,
  fit = "cover",
  previewBg,
}: {
  value: UploadedImage[];
  onChange: (v: UploadedImage[]) => void;
  multiple?: boolean;
  max?: number;
  label?: string;
  hint?: string;
  /** Recommended dimensions for where this image appears, e.g. "1200 × 900 px (4:3)". */
  size?: string;
  /** Saved focus points by url; with onFocus, each photo gets an "Adjust framing" button. */
  focus?: FocusMap;
  /** Save a focus point ("" resets it); resolves false if saving failed. */
  onFocus?: (url: string, point: string) => Promise<boolean>;
  /** "contain" shows the whole image (logos); "cover" fills the tile (photos). */
  fit?: "cover" | "contain";
  /** Background class for the preview tile, e.g. a dark one for a white logo. */
  previewBg?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const fresh = useRef(new Set<string>());
  const [busy, setBusy] = useState<{ id: string; preview: string }[]>([]);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [framing, setFraming] = useState<string | null>(null);
  const [dims, setDims] = useState<Record<string, string>>({});
  const [sizes, setSizes] = useState<Record<string, number>>({});

  // Images saved as a bare URL (site photos) carry no byte size, so read it from the file itself.
  const missing = value.filter((v) => !v.bytes && !sizes[v.url]).map((v) => v.url).join("|");
  useEffect(() => {
    if (!missing) return;
    let alive = true;
    for (const url of missing.split("|")) {
      fetch(url, { method: "HEAD" })
        .then(async (r) => {
          let n = Number(r.headers.get("content-length"));
          if (!n) n = (await (await fetch(url)).blob()).size;
          if (alive && n) setSizes((s) => ({ ...s, [url]: n }));
        })
        .catch(() => {});
    }
    return () => { alive = false; };
  }, [missing]);

  async function handleFiles(list: FileList | File[]) {
    setError("");
    let files = Array.from(list);
    const room = multiple ? max - value.length : 1;
    if (files.length > room) {
      setError(multiple ? `You can add ${Math.max(room, 0)} more image(s) (max ${max}).` : "");
      files = files.slice(0, Math.max(room, 1));
    }
    for (const f of files) {
      if (!TYPES.includes(f.type)) return setError(`"${f.name}" must be a JPG, PNG or WebP image.`);
      if (f.size > MAX_PICK_BYTES) return setError(`"${f.name}" is larger than 25 MB.`);
    }
    if (files.length === 0) return;

    const previews = files.map((f) => ({ id: crypto.randomUUID(), preview: URL.createObjectURL(f) }));
    setBusy((b) => [...b, ...previews]);
    try {
      const got: UploadedImage[] = [];
      for (const orig of files) {
        const f = await shrink(orig);
        if (f.size > MAX_UPLOAD_BYTES) { setError(`"${orig.name}" is still over 4 MB after shrinking. Use a smaller photo.`); continue; }
        const fd = new FormData(); // one file per request keeps each under the host's size cap
        fd.append("files", f);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { setError(data.error ?? `"${orig.name}" could not be uploaded (${res.status}).`); continue; }
        const imgs = data.images as UploadedImage[];
        imgs.forEach((i) => i.publicId && fresh.current.add(i.publicId));
        got.push(...imgs);
      }
      if (got.length) onChange(multiple ? [...value, ...got] : got.slice(0, 1));
    } catch {
      setError("Network error during upload.");
    } finally {
      previews.forEach((p) => URL.revokeObjectURL(p.preview));
      setBusy((b) => b.filter((x) => !previews.some((p) => p.id === x.id)));
      if (input.current) input.current.value = "";
    }
  }

  async function remove(img: UploadedImage) {
    onChange(value.filter((v) => v.url !== img.url));
    if (img.publicId && fresh.current.has(img.publicId)) {
      fresh.current.delete(img.publicId);
      await api("/api/upload", "DELETE", { publicId: img.publicId });
    }
  }

  function makeFirst(img: UploadedImage) {
    onChange([img, ...value.filter((v) => v.url !== img.url)]);
  }

  return (
    <div>
      {label && <p className="label">{label}</p>}
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
        className={cn(
          "rounded-2xl border-2 border-dashed p-4 transition",
          drag ? "border-ocean bg-ocean/5" : "border-slate-300 bg-slate-50",
        )}
      >
        {(value.length > 0 || busy.length > 0) && (
          <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {value.map((img, i) => (
              <li key={img.url}>
              <div className={cn("group relative aspect-[4/3] overflow-hidden rounded-xl ring-1 ring-black/10", previewBg ?? "bg-white")}>
                <Image src={img.url} alt={img.alt || "Uploaded image"} fill sizes="200px" onLoad={(e) => { const t = e.currentTarget; setDims((d) => d[img.url] ? d : { ...d, [img.url]: `${t.naturalWidth} × ${t.naturalHeight} px` }); }} className={fit === "contain" ? "object-contain p-3" : "object-cover"} style={focus?.[img.url] ? { objectPosition: focusPosition(focus[img.url]) } : undefined} />
                <button
                  type="button"
                  onClick={() => remove(img)}
                  aria-label="Remove image"
                  className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/65 text-white hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
                {multiple && i > 0 && (
                  <button
                    type="button"
                    onClick={() => makeFirst(img)}
                    className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[11px] text-white opacity-0 transition hover:bg-ocean group-hover:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100"
                  >
                    <Star className="h-3 w-3" /> Make first
                  </button>
                )}
                {onFocus && (
                  <button
                    type="button"
                    onClick={() => setFraming(img.url)}
                    aria-label="Adjust framing"
                    title="Adjust framing: keep the subject in view on phones and banners"
                    className={cn("absolute bottom-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full text-white hover:bg-ocean", focus?.[img.url] ? "bg-ocean" : "bg-black/65")}
                  >
                    <Crosshair className="h-4 w-4" />
                  </button>
                )}
              </div>
              {(() => {
                const d = dims[img.url] ?? (img.width && img.height ? `${img.width} × ${img.height} px` : "");
                const b = img.bytes || sizes[img.url];
                return (
                  <p className="mt-1 text-center text-[11px] font-medium leading-tight text-slate-600" title="Size of the uploaded image">
                    {d && <span className="block">{d}</span>}
                    {b ? <span className="block">{fmtBytes(b)}</span> : null}
                    {!d && !b && "Loading size…"}
                  </p>
                );
              })()}
              </li>
            ))}
            {busy.map((b) => (
              <li key={b.id} className="relative aspect-[4/3] overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.preview} alt="Uploading" className="h-full w-full object-cover opacity-50" />
                <span className="absolute inset-0 grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-ocean" /></span>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={input}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          className="sr-only"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <label htmlFor={id} className="flex cursor-pointer flex-col items-center gap-1 py-4 text-center text-sm text-slate-600 hover:text-ocean">
          <span
            aria-hidden
            className="h-9 w-9 bg-ocean"
            style={{ mask: "url(/images/icons/upload-cloud.png) center / contain no-repeat", WebkitMask: "url(/images/icons/upload-cloud.png) center / contain no-repeat" }}
          />
          <span className="font-semibold text-ink">{multiple ? "Click to upload images" : value.length ? "Replace image" : "Click to upload an image"}</span>
          <span>or drag and drop · JPG, PNG, WebP · up to 25 MB, auto-resized</span>
        </label>
      </div>
      {size && (
        <p className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-ocean/5 px-2.5 py-1.5 text-xs text-slate-700">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/icons/image-size.png" alt="" aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          <span><strong className="font-semibold text-ink">Recommended size:</strong> {size}</span>
        </p>
      )}
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
      {framing && onFocus && (
        <FocusPicker url={framing} initial={focus?.[framing]} onSave={(p) => onFocus(framing, p)} onClose={() => setFraming(null)} />
      )}
    </div>
  );
}
