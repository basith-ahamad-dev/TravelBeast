import { PageHeader } from "@/components/admin/PageHeader";
import { StorageMeter } from "@/components/admin/StorageMeter";
import { CleanupButton } from "@/components/admin/CleanupButton";
import { cloudinaryEnabled } from "@/lib/storage";
import { formatBytes, formatDate } from "@/lib/utils";
import { storageDetails } from "@/server/storage-usage";

export default async function AdminStoragePage() {
  const s = await storageDetails();
  return (
    <>
      <PageHeader title="Storage" subtitle="How much of your database allowance the website is using." />
      <div className="space-y-6">
        {cloudinaryEnabled() && <p className="card p-4 text-sm">Cloudinary is set up, so new photos are stored there and do not count towards this total.</p>}
        <section className="card p-6">
          <StorageMeter usage={s} />
          <p className="mt-3 text-xs text-slate-500">
            {s.exact ? "The total is the size of this website’s database: photos, packages, enquiries and everything else." : "The database size could not be read, so only photos are counted."}
            {" "}Check the Turso dashboard for the figure for your whole account.
          </p>
        </section>

        <section className="card p-6">
          <h2 className="text-lg">Unused photos</h2>
          <p className="mb-4 mt-1 text-sm text-slate-600">
            {s.unusedCount === 0
              ? "No unused photos found."
              : `${s.unusedCount} photo(s) (${formatBytes(s.unusedBytes)}) are not used anywhere on the website.`}
            {" "}Photos uploaded in the last 24 hours are always kept.
          </p>
          <CleanupButton count={s.unusedCount} />
        </section>

        <section className="card p-6">
          <h2 className="mb-3 text-lg">Largest photos</h2>
          {s.largest.length === 0 ? <p className="text-sm text-slate-500">No photos have been uploaded yet.</p> : (
            <ul className="divide-y divide-slate-100">
              {s.largest.map((f) => (
                <li key={f.name} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/media/${f.name}`} alt="" loading="lazy" className="h-12 w-16 rounded-lg bg-mist object-cover" />
                  <a href={`/media/${f.name}`} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-sm font-semibold text-ocean hover:underline">Uploaded {formatDate(f.createdAt)}</a>
                  <span className="shrink-0 text-sm">{formatBytes(f.bytes)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
