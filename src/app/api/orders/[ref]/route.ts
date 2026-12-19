import { NextResponse } from "next/server";
import { authoriseOrder, toPublicOrder } from "@/lib/order-access";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { ref: string } }) {
  if (!rateLimit(`order-get:${clientIp(req)}`, 120, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const url = new URL(req.url);
  const order = await authoriseOrder(params.ref, { token: url.searchParams.get("t"), phone: req.headers.get("x-order-phone") });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json(await toPublicOrder(order), { headers: { "Cache-Control": "no-store" } });
}
