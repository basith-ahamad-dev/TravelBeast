import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin, HttpError } from "@/lib/auth";

const schema = z.object({ type: z.enum(["destination", "tour", "review"]), id: z.string().min(1), dir: z.enum(["up", "down"]) });

/** Moves one item a place up/down, then renumbers the whole list 0..n so the order is always clean. */
export const POST = handle(async (req) => {
  await requireAdmin();
  const { type, id, dir } = await parseBody(req, schema);
  const select = { id: true, sortOrder: true } as const;
  const rows: { id: string; sortOrder: number }[] =
    type === "destination"
      ? await db.destination.findMany({ select, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })
      : type === "tour"
        ? await db.tourPackage.findMany({ select, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] })
        : await db.review.findMany({ select, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  const from = rows.findIndex((r) => r.id === id);
  if (from < 0) throw new HttpError(404, "Item not found");
  const to = dir === "up" ? from - 1 : from + 1;
  if (to < 0 || to >= rows.length) return ok({ ok: true });
  const set = (rid: string, n: number) => {
    const args = { where: { id: rid }, data: { sortOrder: n } };
    return type === "destination" ? db.destination.update(args) : type === "tour" ? db.tourPackage.update(args) : db.review.update(args);
  };
  const clean = rows.every((r, i) => r.sortOrder === i);
  if (clean) {
    // Fast path: list is already numbered 0..n, so only the two swapped rows change.
    await db.$transaction([set(rows[from].id, to), set(rows[to].id, from)]);
  } else {
    [rows[from], rows[to]] = [rows[to], rows[from]];
    await db.$transaction(rows.map((r, i) => set(r.id, i)));
  }
  revalidatePath("/", "layout");
  return ok({ ok: true });
});
