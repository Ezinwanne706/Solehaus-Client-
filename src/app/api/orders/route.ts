import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkoutSchema } from "@/lib/validation";
import { quoteDelivery } from "@/lib/delivery";
import { generateReference } from "@/lib/order-ref";
import { signOrder } from "@/lib/token";
import { normalisePhone } from "@/lib/phone";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

class StockError extends Error {}

export async function POST(req: Request) {
  if (!rateLimit(`order:${clientIp(req)}`, 8, 10 * 60_000)) return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });

  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid details", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const d = parsed.data;

  // Merge duplicate lines (same product + size).
  const merged = new Map<string, { productId: string; size: number; quantity: number }>();
  for (const l of d.items) {
    const k = `${l.productId}:${l.size}`;
    const ex = merged.get(k);
    if (ex) ex.quantity += l.quantity;
    else merged.set(k, { ...l });
  }
  const lines = [...merged.values()];

  const products = await db.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) }, published: true },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
  });
  const fee = await quoteDelivery({ state: d.state, city: d.city, area: d.area });
  const reference = await generateReference();

  try {
    const order = await db.$transaction(async (tx) => {
      let subtotal = 0;
      const items = [];
      for (const l of lines) {
        const p = products.find((x) => x.id === l.productId);
        if (!p) throw new StockError("One of the items in your cart is no longer available.");
        // Atomic, race-safe stock reservation: only decrements if enough stock remains.
        const res = await tx.productVariant.updateMany({
          where: { productId: p.id, size: l.size, stock: { gte: l.quantity } },
          data: { stock: { decrement: l.quantity } },
        });
        if (res.count !== 1) throw new StockError(`${p.name} in size ${l.size} is no longer available in the quantity you selected.`);
        subtotal += p.price * l.quantity; // price always from the database
        items.push({ productId: p.id, name: p.name, image: p.images[0]?.url ?? null, size: l.size, quantity: l.quantity, unitPrice: p.price });
      }
      return tx.order.create({
        data: {
          reference,
          firstName: d.firstName, lastName: d.lastName, email: d.email.toLowerCase(),
          phone: d.phone, phoneNorm: normalisePhone(d.phone), whatsapp: d.whatsapp,
          state: d.state, city: d.city, area: d.area || null, address: d.address,
          landmark: d.landmark || null, instructions: d.instructions || null,
          subtotal, deliveryFee: fee, total: subtotal + fee,
          items: { create: items },
          events: { create: [{ kind: "created", message: "Order placed. Awaiting bank transfer." }] },
        },
        select: { reference: true },
      });
    });
    return NextResponse.json({ reference: order.reference, token: signOrder(order.reference) }, { status: 201 });
  } catch (err) {
    if (err instanceof StockError) return NextResponse.json({ error: err.message }, { status: 409 });
    console.error("[orders] create failed", err);
    return NextResponse.json({ error: "We could not place your order. Please try again." }, { status: 500 });
  }
}
