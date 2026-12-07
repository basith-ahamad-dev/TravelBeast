import { z } from "zod";
import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { seasonModes } from "@/data/season";
import { getSettings } from "@/lib/queries";

const schema = z.object({ seasonMode: z.enum(seasonModes as [string, ...string[]]) });

export const PUT = handle(async (req) => {
  await requireAdmin();
  const { seasonMode } = await parseBody(req, schema);
  await getSettings(); // make sure the row exists
  return ok(await db.websiteSettings.update({ where: { id: "main" }, data: { seasonMode } }));
});
