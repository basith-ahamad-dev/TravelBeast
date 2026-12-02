import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { placeSchema } from "@/lib/tour-validation";
import { placeSlug } from "@/server/tours";

export const POST = handle(async (req) => {
  await requireAdmin();
  const input = await parseBody(req, placeSchema);
  return ok(await db.tourDestination.create({ data: { ...input, slug: await placeSlug(input.name) } }), 201);
});
