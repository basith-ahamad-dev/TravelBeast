import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin, HttpError } from "@/lib/auth";

const schema = z.object({ type: z.enum(["destination", "tour"]), id: z.string().min(1), dir: z.enum(["up", "down"]) });

/** Moves one item a place up/down, then renumbers the whole list 0..n so the order is always clean. */
export const POST = handle(async (req) => {
  await requireAdmin();
  const { type, id, dir } = await parseBody(req, schema);
  const ids =
    type === "destination"
      ? (await db.destination.findMany({ select: { id: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })).map((r) => r.id)
      : (await db.tourPackage.findMany({ select: { id: true }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] })).map((r) => r.id);
  const from = ids.indexOf(id);
  if (from < 0) throw new HttpError(404, "Item not found");
  const to = dir === "up" ? from - 1 : from + 1;
  if (to >= 0 && to < ids.length) [ids[from], ids[to]] = [ids[to], ids[from]];
  await db.$transaction(
    ids.map((rid, i) =>
      type === "destination"
        ? db.destination.update({ where: { id: rid }, data: { sortOrder: i } })
        : db.tourPackage.update({ where: { id: rid }, data: { sortOrder: i } }),
    ),
  );
  revalidatePath("/", "layout");
  return ok({ ok: true });
});
