import { Prisma } from "@prisma/client";
import { db } from "./db";
import { verifyOrderToken } from "./token";
import { normalisePhone } from "./phone";
import { getBankDetails } from "./settings";

export const orderInclude = {
  items: true,
  receipts: { select: { id: true, fileName: true, createdAt: true }, orderBy: { createdAt: "desc" as const } },
  events: { orderBy: { createdAt: "asc" as const } },
} satisfies Prisma.OrderInclude;

export type FullOrder = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export const loadOrder = (reference: string) =>
  db.order.findUnique({ where: { reference }, include: orderInclude });

/**
 * Server-side access check. An order is only returned when the caller holds the signed
 * token for that exact reference OR supplies the phone number used at checkout.
 * Every failure path returns null so callers can respond identically (no enumeration).
 */
export async function authoriseOrder(
  reference: string,
  creds: { token?: string | null; phone?: string | null },
): Promise<FullOrder | null> {
  const order = await loadOrder(reference);
  if (!order) return null;
  if (creds.token && verifyOrderToken(reference, creds.token)) return order;
  if (creds.phone && normalisePhone(creds.phone).length === 10 && normalisePhone(creds.phone) === order.phoneNorm) return order;
  return null;
}

/** Customer-safe shape. Never includes receipt files, other customers, or internal notes. */
export async function toPublicOrder(o: FullOrder) {
  const awaiting = o.paymentStatus === "AWAITING_PAYMENT" || o.paymentStatus === "RECEIPT_SUBMITTED" || o.paymentStatus === "PAYMENT_REJECTED";
  return {
    reference: o.reference,
    firstName: o.firstName,
    lastName: o.lastName,
    email: o.email,
    phone: o.phone,
    state: o.state,
    city: o.city,
    area: o.area,
    address: o.address,
    landmark: o.landmark,
    instructions: o.instructions,
    subtotal: o.subtotal,
    deliveryFee: o.deliveryFee,
    total: o.total,
    paymentStatus: o.paymentStatus,
    fulfilmentStatus: o.fulfilmentStatus,
    trackingInfo: o.trackingInfo,
    paymentConfirmedAt: o.paymentConfirmedAt?.toISOString() ?? null,
    processingAt: o.processingAt?.toISOString() ?? null,
    dispatchedAt: o.dispatchedAt?.toISOString() ?? null,
    deliveredAt: o.deliveredAt?.toISOString() ?? null,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    receiptCount: o.receipts.length,
    items: o.items.map((i) => ({ id: i.id, name: i.name, image: i.image, size: i.size, quantity: i.quantity, unitPrice: i.unitPrice })),
    events: o.events.filter((e) => e.kind !== "email").map((e) => ({ id: e.id, message: e.message, createdAt: e.createdAt.toISOString() })),
    bank: awaiting ? await getBankDetails() : null,
  };
}

export type PublicOrder = Awaited<ReturnType<typeof toPublicOrder>>;
