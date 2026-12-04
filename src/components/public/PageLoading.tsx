/** Shown the moment a link is clicked, while the next page is fetched. */
export default function PageLoading() {
  return (
    <div className="grid min-h-[70vh] place-items-center" role="status" aria-label="Loading page">
      <span className="h-12 w-12 animate-spin rounded-full border-4 border-ocean/20 border-t-sunset" />
    </div>
  );
}
