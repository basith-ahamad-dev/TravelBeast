export const dynamic = "force-dynamic";

/** Authoritative server time, so the public clock does not depend on the visitor's device clock. */
export function GET() {
  return Response.json({ now: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}
