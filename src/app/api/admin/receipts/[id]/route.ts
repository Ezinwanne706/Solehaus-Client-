import { db } from "@/lib/db";
import { verifyAdminKey } from "@/lib/token";
import { readReceipt } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Admin-only receipt download (x-admin-key header). Receipts are never publicly addressable. */
export async function GET(req: Request, { params }: { params: { id: string } }) {
  if (!verifyAdminKey(req)) return new Response("Unauthorized", { status: 401 });
  const r = await db.receipt.findUnique({ where: { id: params.id } });
  if (!r) return new Response("Not found", { status: 404 });
  const buf = await readReceipt(r.storageKey);
  return new Response(new Uint8Array(buf), {
    headers: { "Content-Type": r.mimeType, "Content-Disposition": `inline; filename="${r.fileName}"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
