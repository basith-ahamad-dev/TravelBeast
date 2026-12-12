import { db } from "@/lib/db";
import { PageHeader } from "@/components/admin/PageHeader";
import { AdminPagination, ADMIN_PAGE_SIZE, pageNum } from "@/components/admin/AdminPagination";
import { ReviewsManager } from "@/components/admin/ReviewsManager";

export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = pageNum((await searchParams).page);
  const [rows, total, packages, tours] = await Promise.all([
    db.review.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], skip: (page - 1) * ADMIN_PAGE_SIZE, take: ADMIN_PAGE_SIZE, include: { images: true } }),
    db.review.count(),
    db.package.findMany({ select: { id: true, title: true }, orderBy: { title: "asc" } }),
    db.tourPackage.findMany({ select: { id: true, title: true }, orderBy: { title: "asc" } }),
  ]);
  return (
    <>
      <PageHeader title="Customer reviews" subtitle="Published reviews appear automatically on the website." />
      <ReviewsManager
        first={page === 1}
        last={page * ADMIN_PAGE_SIZE >= total}
        packages={packages}
        tours={tours}
        rows={rows.map((r) => ({
          id: r.id, customerName: r.customerName, location: r.location, rating: r.rating, text: r.text, published: r.published,
          source: r.source, sourceUrl: r.sourceUrl, verified: r.verified,
          packageId: r.packageId, tourId: r.tourId, avatarUrl: r.avatarUrl, avatarPublicId: r.avatarPublicId,
          images: r.images.map((i) => ({ url: i.url, publicId: i.publicId })), createdAt: r.createdAt.toISOString(),
        }))}
      />
      <AdminPagination page={page} pages={Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE))} total={total} basePath="/admin/reviews" />
    </>
  );
}
