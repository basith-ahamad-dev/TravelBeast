import { cn, formatBytes } from "@/lib/utils";

type Props = { usage: { total: number; limit: number; percent: number; photoCount: number; photoBytes: number } };

export function StorageMeter({ usage }: Props) {
  const { total, limit, percent, photoCount, photoBytes } = usage;
  const color = percent >= 90 ? "bg-red-600" : percent >= 70 ? "bg-amber-500" : "bg-ocean";
  return (
    <div>
      <p className="flex flex-wrap items-baseline justify-between gap-2">
        <span><span className="font-heading text-3xl font-semibold">{formatBytes(total)}</span> <span className="text-slate-500">of {formatBytes(limit)} used</span></span>
        <span className="text-sm font-semibold">{percent > 0 && percent < 0.1 ? "<0.1" : percent.toFixed(1)}%</span>
      </p>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label="Storage used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}>
        <div className={cn("h-full rounded-full", color)} style={{ width: `${total > 0 ? Math.max(percent, 1) : 0}%` }} />
      </div>
      <p className="mt-2 text-sm text-slate-500">
        {formatBytes(Math.max(limit - total, 0))} free · {photoCount} uploaded photo{photoCount === 1 ? "" : "s"} ({formatBytes(photoBytes)})
      </p>
      {percent >= 70 && <p className={cn("mt-2 text-sm font-semibold", percent >= 90 ? "text-red-600" : "text-amber-700")}>Storage is getting full. Delete photos you no longer need.</p>}
    </div>
  );
}
