import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifyAdminKey } from "@/lib/token";
import { sendOrderEmail, type EmailKind } from "@/lib/email";

export const dynamic = "force-dynamic";

/**
 * Called by the SOLEHAUS admin dashboard (server-to-server, x-admin-key header).
 * This is the ONLY way a payment becomes "confirmed"; the open customer page picks it up via SSE.
 */
const body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("confirm_payment") }),
  z.object({ action: z.literal("reject_payment"), note: z.string().max(300).optional() }),
  z.object({ action: z.literal("set_status"), status: z.enum(["PROCESSING", "DISPATCHED", "DELIVERED"]), trackingInfo: z.string().max(300).optional() }),
  z.object({ action: z.literal("set_delivery_fee"), deliveryFee: z.number().int().min(0).max(500000) }),
  z.object({ action: z.literal("cancel"), note: z.string().max(300).optional() }),
]);

const ORDER = ["PENDING", "PROCESSING", "DISPATCHED", "DELIVERED"] as const;

export async function POST(req: Request, { params }: { params: { ref: string } }) {
  if (!verifyAdminKey(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const b = parsed.data;

  const order = await db.order.findUnique({ where: { reference: params.ref }, include: { items: true } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.fulfilmentStatus === "CANCELLED") return NextResponse.json({ error: "Order is cancelled" }, { status: 409 });

  let email: EmailKind | null = null;

  switch (b.action) {
    case "confirm_payment": {
      if (order.paymentStatus === "PAYMENT_CONFIRMED") return NextResponse.json({ ok: true, alreadyConfirmed: true });
      await db.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: "PAYMENT_CONFIRMED",
          paymentConfirmedAt: new Date(),
          events: { create: { kind: "payment", message: "Payment confirmed. Your order is moving into fulfilment." } },
        },
      });
      email = "payment_confirmed";
      break;
    }
    case "reject_payment": {
      if (order.paymentStatus === "PAYMENT_CONFIRMED") return NextResponse.json({ error: "Payment already confirmed" }, { status: 409 });
      await db.order.update({
        where: { id: order.id },
        data: { paymentStatus: "PAYMENT_REJECTED", events: { create: { kind: "payment", message: b.note || "We could not verify your transfer. Please contact us." } } },
      });
      break;
    }
    case "set_delivery_fee": {
      if (order.paymentStatus === "PAYMENT_CONFIRMED") return NextResponse.json({ error: "Cannot change fee after payment is confirmed" }, { status: 409 });
      await db.order.update({
        where: { id: order.id },
        data: { deliveryFee: b.deliveryFee, total: order.subtotal + b.deliveryFee, events: { create: { kind: "fee", message: "Delivery charge updated for your order." } } },
      });
      break;
    }
    case "set_status": {
      if (order.paymentStatus !== "PAYMENT_CONFIRMED") return NextResponse.json({ error: "Confirm payment first" }, { status: 409 });
      if (ORDER.indexOf(b.status) <= ORDER.indexOf(order.fulfilmentStatus as (typeof ORDER)[number])) {
        return NextResponse.json({ error: "Status can only move forward" }, { status: 409 });
      }
      const now = new Date();
      const msg = { PROCESSING: "Your order is being processed.", DISPATCHED: "Your order has been dispatched.", DELIVERED: "Your order has been delivered." }[b.status];
      await db.order.update({
        where: { id: order.id },
        data: {
          fulfilmentStatus: b.status,
          trackingInfo: b.trackingInfo ?? order.trackingInfo,
          processingAt: b.status === "PROCESSING" ? now : order.processingAt,
          dispatchedAt: b.status === "DISPATCHED" ? now : order.dispatchedAt,
          deliveredAt: b.status === "DELIVERED" ? now : order.deliveredAt,
          events: { create: { kind: "status", message: msg } },
        },
      });
      email = b.status === "PROCESSING" ? "processing" : b.status === "DISPATCHED" ? "dispatched" : "delivered";
      break;
    }
    case "cancel": {
      if (order.paymentStatus === "PAYMENT_CONFIRMED") return NextResponse.json({ error: "Paid orders must be refunded manually first" }, { status: 409 });
      await db.$transaction([
        ...order.items.map((i) => db.productVariant.updateMany({ where: { productId: i.productId, size: i.size }, data: { stock: { increment: i.quantity } } })),
        db.order.update({ where: { id: order.id }, data: { fulfilmentStatus: "CANCELLED", events: { create: { kind: "status", message: b.note || "Order cancelled." } } } }),
      ]);
      break;
    }
  }

  // Email is sent after the state change is committed; failure never rolls back the confirmation.
  const emailed = email ? await sendOrderEmail(order.reference, email) : null;
  return NextResponse.json({ ok: true, emailed });
}
