import { z } from "zod";
import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin, HttpError } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const { name } = await parseBody(req, z.object({ name: z.string().trim().min(2, "Enter a name").max(60) }));
  // slug is kept stable so existing links don't break
  return ok(await db.tourCategory.update({ where: { id }, data: { name } }));
});

export const DELETE = handle<Ctx>(async (_req, { params }) => {
  await requireAdmin();
  const { id } = await params;
  const used = await db.tourPackage.count({ where: { categoryId: id } });
  if (used > 0) throw new HttpError(409, `${used} package${used === 1 ? " uses" : "s use"} this category. Move them to another category first.`);
  await db.tourCategory.delete({ where: { id } });
  return ok({ ok: true });
});
