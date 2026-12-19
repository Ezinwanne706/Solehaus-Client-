import nodemailer from "nodemailer";
import { db } from "./db";
import { config } from "./config";
import { signOrder } from "./token";
import { loadOrder, type FullOrder } from "./order-access";
import { naira, FULFILMENT_LABEL, PAYMENT_LABEL } from "./format";

export type EmailKind = "payment_confirmed" | "processing" | "dispatched" | "delivered";

const SITE = () => config.siteUrl.replace(/\/$/, "");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const COPY: Record<EmailKind, { subject: (r: string) => string; heading: string; intro: string }> = {
  payment_confirmed: {
    subject: (r) => `Payment confirmed — order ${r}`,
    heading: "Payment confirmed",
    intro: "We have checked our account and your transfer is confirmed. Your order now moves into fulfilment. We will email you again as soon as its status changes.",
  },
  processing: {
    subject: (r) => `Your SOLEHAUS order ${r} is being processed`,
    heading: "Your order is being processed",
    intro: "Your pair is being prepared and packed.",
  },
  dispatched: {
    subject: (r) => `Your SOLEHAUS order ${r} has been dispatched`,
    heading: "Your order has been dispatched",
    intro: "Your parcel has left us and is on its way to your delivery address.",
  },
  delivered: {
    subject: (r) => `Your SOLEHAUS order ${r} has been delivered`,
    heading: "Your order has been delivered",
    intro: "Our records show your parcel has been delivered. We hope you enjoy every step.",
  },
};

function render(o: FullOrder, kind: EmailKind) {
  const c = COPY[kind];
  const link = `${SITE()}/order/${o.reference}?t=${signOrder(o.reference)}`;
  const phone = config.supportPhone;
  const wa = config.supportWhatsapp;
  const support = config.supportEmail;
  const rows = o.items
    .map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)}<br><span style="color:#777;font-size:13px">Size ${i.size} × ${i.quantity}</span></td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${naira(i.unitPrice * i.quantity)}</td></tr>`)
    .join("");
  const addr = [o.address, o.area, o.city, o.state].filter(Boolean).map((s) => esc(s as string)).join(", ");
  const html = `<!doctype html><html><body style="margin:0;background:#faf9f7;font-family:Helvetica,Arial,sans-serif;color:#0c0c0c">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #e6e2da">
<tr><td align="center" style="background:#0c0c0c;padding:22px"><img src="${SITE()}/logo.jpg" alt="SOLEHAUS" width="120" height="120" style="display:block;border:0"></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 8px;font-size:22px;letter-spacing:.5px">${c.heading}</h1>
<p style="margin:0 0 18px;line-height:1.6;color:#444">Hello ${esc(o.firstName)} ${esc(o.lastName)}, ${c.intro}</p>
<p style="margin:0 0 4px;font-size:12px;letter-spacing:2px;color:#777">ORDER REFERENCE</p>
<p style="margin:0 0 18px;font-size:20px;font-weight:bold;letter-spacing:1px">${o.reference}</p>
<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows}
<tr><td style="padding:8px 0;color:#555">Delivery charge</td><td style="text-align:right;padding:8px 0">${naira(o.deliveryFee)}</td></tr>
<tr><td style="padding:8px 0;font-weight:bold">${kind === "payment_confirmed" ? "Amount paid" : "Order total"}</td><td style="text-align:right;padding:8px 0;font-weight:bold">${naira(o.total)}</td></tr></table>
<p style="margin:20px 0 4px;font-size:12px;letter-spacing:2px;color:#777">DELIVERY ADDRESS</p>
<p style="margin:0;line-height:1.6;font-size:14px">${addr}${o.landmark ? `<br>Landmark: ${esc(o.landmark)}` : ""}${o.instructions ? `<br>Instructions: ${esc(o.instructions)}` : ""}</p>
<p style="margin:20px 0 4px;font-size:12px;letter-spacing:2px;color:#777">CURRENT STATUS</p>
<p style="margin:0;font-size:14px">Payment: <b>${PAYMENT_LABEL[o.paymentStatus]}</b><br>Order: <b>${FULFILMENT_LABEL[o.fulfilmentStatus]}</b>${o.trackingInfo ? `<br>Tracking: ${esc(o.trackingInfo)}` : ""}</p>
<p style="margin:26px 0"><a href="${link}" style="background:#0c0c0c;color:#fff;text-decoration:none;padding:14px 26px;font-size:13px;letter-spacing:2px">TRACK YOUR ORDER</a></p>
<p style="margin:0;font-size:13px;color:#666;line-height:1.6">Questions? ${phone ? `Call or WhatsApp ${esc(phone)}` : ""}${wa ? ` · <a href="https://wa.me/${esc(wa)}">WhatsApp</a>` : ""}${support ? ` · ${esc(support)}` : ""}</p>
</td></tr></table>
<p style="font-size:12px;color:#999;margin-top:14px">SOLEHAUS — Every step, a statement.</p>
</td></tr></table></body></html>`;
  const text = `${c.heading}\n\nOrder ${o.reference}\n${o.items.map((i) => `${i.name} (size ${i.size}) x${i.quantity} — ${naira(i.unitPrice * i.quantity)}`).join("\n")}\nDelivery: ${naira(o.deliveryFee)}\nTotal: ${naira(o.total)}\n\nTrack: ${link}`;
  return { subject: c.subject(o.reference), html, text };
}

let transport: nodemailer.Transporter | null = null;
function getTransport() {
  if (!config.smtp.host) return null;
  transport ??= nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
  });
  return transport;
}

/** Never throws: an email failure must not undo a payment confirmation. Result is logged on the order. */
export async function sendOrderEmail(reference: string, kind: EmailKind): Promise<boolean> {
  try {
    const order = await loadOrder(reference);
    if (!order) return false;
    const { subject, html, text } = render(order, kind);
    const t = getTransport();
    if (!t) {
      console.warn(`[email] SMTP not configured; skipped "${subject}" to ${order.email}`);
      await db.orderEvent.create({ data: { orderId: order.id, kind: "email", message: `email_skipped:${kind}` } });
      return false;
    }
    await t.sendMail({ from: config.smtp.from, to: order.email, subject, html, text });
    await db.orderEvent.create({ data: { orderId: order.id, kind: "email", message: `email_sent:${kind}` } });
    return true;
  } catch (err) {
    console.error("[email] failed", err);
    return false;
  }
}
