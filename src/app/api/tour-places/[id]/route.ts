import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { placeSchema } from "@/lib/tour-validation";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const { id } = await params;
  return ok(await db.tourDestination.update({ where: { id }, data: await parseBody(req, placeSchema) }));
});

export const DELETE = handle<Ctx>(async (_req, { params }) => {
  await requireAdmin();
  const { id } = await params;
  await db.tourDestination.delete({ where: { id } }); // refused while a tour still uses it
  return ok({ ok: true });
});
