import { NextResponse } from "next/server";
import { z } from "zod";
import { authoriseOrder } from "@/lib/order-access";
import { signOrder } from "@/lib/token";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!rateLimit(`track:${clientIp(req)}`, 10, 10 * 60_000)) return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });
  const p = z.object({ reference: z.string().trim().toUpperCase().min(4).max(20), phone: z.string().trim().min(7).max(20) }).safeParse(await req.json().catch(() => null));
  const generic = NextResponse.json({ error: "We could not find an order matching that reference and phone number." }, { status: 404 });
  if (!p.success) return generic;
  const order = await authoriseOrder(p.data.reference, { phone: p.data.phone });
  if (!order) return generic; // identical response whether the reference exists or not
  return NextResponse.json({ reference: order.reference, token: signOrder(order.reference) });
}
