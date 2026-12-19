import { NextResponse } from "next/server";
import { z } from "zod";
import { quoteDelivery } from "@/lib/delivery";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const p = z.object({ state: z.string().min(1), city: z.string().optional(), area: z.string().optional() }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Select a state" }, { status: 400 });
  return NextResponse.json({ fee: await quoteDelivery(p.data) });
}
