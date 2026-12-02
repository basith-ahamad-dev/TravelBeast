import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { tourSchema } from "@/lib/tour-validation";
import { createTour } from "@/server/tours";

export const POST = handle(async (req) => {
  await requireAdmin();
  return ok(await createTour(await parseBody(req, tourSchema)), 201);
});
