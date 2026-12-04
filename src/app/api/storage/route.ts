import { handle, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { deleteUnusedFiles } from "@/server/storage-usage";

// Admin: remove uploaded photos that nothing on the website uses
export const DELETE = handle(async () => {
  await requireAdmin();
  return ok({ deleted: await deleteUnusedFiles() });
});
