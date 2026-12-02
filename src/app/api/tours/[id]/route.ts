import { z } from "zod";
import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { tourSchema } from "@/lib/tour-validation";
import { updateTour } from "@/server/tours";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const { id } = await params;
  return ok(await updateTour(id, await parseBody(req, tourSchema)));
});

export const PATCH = handle<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(req, z.object({ published: z.boolean() }));
  return ok(await db.tourPackage.update({ where: { id }, data }));
});

export const DELETE = handle<Ctx>(async (_req, { params }) => {
  await requireAdmin();
  const { id } = await params;
  await db.tourPackage.delete({ where: { id } });
  return ok({ ok: true });
});
