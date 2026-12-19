import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { cartLine } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Returns current DB price and stock for each cart line so the UI never relies on stale client data. */
export async function POST(req: Request) {
  const parsed = z.object({ items: z.array(cartLine).max(20) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
  const ids = [...new Set(parsed.data.items.map((i) => i.productId))];
  const products = await db.product.findMany({ where: { id: { in: ids }, published: true }, include: { variants: true } });
  const lines = parsed.data.items.map((i) => {
    const p = products.find((x) => x.id === i.productId);
    const stock = p?.variants.find((v) => v.size === i.size)?.stock ?? 0;
    return { productId: i.productId, size: i.size, price: p?.price ?? 0, stock, available: !!p && stock > 0 };
  });
  return NextResponse.json({ lines });
}
