import { z } from "zod";
import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const categorySchema = z.object({ name: z.string().trim().min(2, "Enter a name").max(60) });

export const POST = handle(async (req) => {
  await requireAdmin();
  const { name } = await parseBody(req, categorySchema);
  const slug = slugify(name);
  if (!slug) return ok({ error: "Enter a valid name" }, 400);
  const last = await db.tourCategory.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
  const c = await db.tourCategory.create({ data: { name, slug, sortOrder: (last?.sortOrder ?? 0) + 1 } });
  return ok(c, 201);
});
