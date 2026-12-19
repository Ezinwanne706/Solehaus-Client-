import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authoriseOrder } from "@/lib/order-access";
import { detectType, saveReceipt } from "@/lib/storage";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(req: Request, { params }: { params: { ref: string } }) {
  if (!rateLimit(`receipt:${clientIp(req)}`, 10, 10 * 60_000)) return NextResponse.json({ error: "Too many uploads. Please wait a few minutes." }, { status: 429 });
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid upload" }, { status: 400 });

  const order = await authoriseOrder(params.ref, { token: String(form.get("t") ?? ""), phone: String(form.get("phone") ?? "") });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.paymentStatus === "PAYMENT_CONFIRMED") return NextResponse.json({ error: "Payment is already confirmed for this order." }, { status: 409 });
  if (order.fulfilmentStatus === "CANCELLED") return NextResponse.json({ error: "This order was cancelled." }, { status: 409 });
  if (order.receipts.length >= 5) return NextResponse.json({ error: "Maximum number of receipts reached. Please contact us." }, { status: 409 });

  const file = form.get("receipt");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a receipt file to upload." }, { status: 400 });
  if (file.size === 0 || file.size > MAX_BYTES) return NextResponse.json({ error: "Receipt must be smaller than 8 MB." }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  const type = detectType(buf);
  if (!type) return NextResponse.json({ error: "Only JPG, JPEG, PNG or PDF receipts are accepted." }, { status: 400 });

  const key = await saveReceipt(buf, type.ext);
  const safeName = file.name.replace(/[^\w.\- ]/g, "_").slice(0, 80) || `receipt.${type.ext}`;

  // Uploading a receipt NEVER marks the order paid; it only moves it to "awaiting verification".
  await db.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: "RECEIPT_SUBMITTED",
      receipts: { create: { storageKey: key, fileName: safeName, mimeType: type.mime, sizeBytes: buf.length } },
      events: { create: { kind: "receipt", message: "Payment receipt submitted. Awaiting admin verification." } },
    },
  });
  return NextResponse.json({ ok: true, paymentStatus: "RECEIPT_SUBMITTED" });
}
