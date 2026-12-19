import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60_000)) return NextResponse.json({ error: "Too many messages. Please wait a few minutes." }, { status: 429 });
  const p = z.object({
    name: z.string().trim().min(1, "Your name is required").max(80),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim().max(20).optional(),
    message: z.string().trim().min(5, "Write your message").max(2000),
  }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message ?? "Invalid message" }, { status: 400 });
  await db.contactMessage.create({ data: p.data });
  return NextResponse.json({ ok: true });
}
