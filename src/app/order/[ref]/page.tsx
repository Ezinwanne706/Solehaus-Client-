"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useLiveOrder } from "@/components/useLiveOrder";
import FulfilmentAnimation from "@/components/FulfilmentAnimation";
import Timeline from "@/components/Timeline";
import { naira, FULFILMENT_LABEL, PAYMENT_LABEL } from "@/lib/format";

export default function OrderPage({ params }: { params: { ref: string } }) {
  const sp = useSearchParams();
  const token = sp.get("t");
  const { order, error, justConfirmed, clearConfirmed } = useLiveOrder(params.ref, token);
  const [showAnim, setShowAnim] = useState(false);

  // Plays when payment flips to confirmed while this page is open, or when arriving from the payment page (?play=1).
  useEffect(() => {
    if (!order || order.paymentStatus !== "PAYMENT_CONFIRMED") return;
    const key = `sh-anim-${order.reference}`;
    if ((justConfirmed || sp.get("play") === "1") && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1"); setShowAnim(true); clearConfirmed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.paymentStatus, justConfirmed]);

  if (error || !token) return <div className="container-x py-28 text-center"><h1 className="display text-5xl">We could not open this order</h1><p className="mt-3 text-mute">Enter your order reference and the phone number used at checkout.</p><Link href="/track" className="btn-primary mt-8">Track my order</Link></div>;
  if (!order) return <div className="container-x py-28 text-center text-mute">Loading your order…</div>;

  const paid = order.paymentStatus === "PAYMENT_CONFIRMED";
  const awaiting = !paid && order.fulfilmentStatus !== "CANCELLED";

  return (
    <div className="container-x py-16 lg:py-24">
      <p className="eyebrow">Order confirmation</p>
      <h1 className="display mt-3 text-5xl sm:text-7xl">{order.reference}</h1>
      <p className="mt-4 text-mute" aria-live="polite">{PAYMENT_LABEL[order.paymentStatus]} · {FULFILMENT_LABEL[order.fulfilmentStatus]}</p>

      {showAnim && (
        <div className="mt-10"><FulfilmentAnimation reference={order.reference} images={order.items.map((i) => i.image).filter((x): x is string => !!x)} onClose={() => setShowAnim(false)} /></div>
      )}
      {paid && !showAnim && <button onClick={() => setShowAnim(true)} className="btn-ghost mt-6">Replay fulfilment animation</button>}
      {awaiting && <div className="mt-8 border border-sand/50 bg-white p-6"><p>{order.paymentStatus === "RECEIPT_SUBMITTED" ? "Your receipt is with us. This page updates by itself as soon as the payment is confirmed." : "We are waiting for your bank transfer."}</p><Link href={`/payment/${order.reference}?t=${token}`} className="btn-primary mt-4">{order.paymentStatus === "RECEIPT_SUBMITTED" ? "View payment details" : "Pay and upload receipt"}</Link></div>}

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <section><h2 className="eyebrow mb-6">Progress</h2><Timeline o={order} />
          {order.events.length > 0 && <div className="mt-10 border-t border-line pt-6"><h3 className="eyebrow mb-4">Updates</h3><ul className="space-y-3 text-sm">{[...order.events].reverse().map((e) => <li key={e.id}><span className="text-mute">{new Date(e.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}</span><br />{e.message}</li>)}</ul></div>}
        </section>
        <section className="space-y-8">
          <div className="border border-line bg-white p-8">
            <h2 className="eyebrow mb-5">Items</h2>
            <ul className="divide-y divide-line">{order.items.map((i) => <li key={i.id} className="flex gap-4 py-4 text-sm">{i.image && <img src={i.image} alt="" className="h-16 w-14 object-cover" />}<div className="flex-1"><p className="uppercase tracking-wide">{i.name}</p><p className="text-mute">EU {i.size} × {i.quantity}</p></div><p>{naira(i.unitPrice * i.quantity)}</p></li>)}</ul>
            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{naira(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd>{naira(order.deliveryFee)}</dd></div>
              <div className="flex justify-between text-base font-medium"><dt>{paid ? "Amount paid" : "Total"}</dt><dd>{naira(order.total)}</dd></div>
            </dl>
          </div>
          <div className="border border-line bg-white p-8 text-sm leading-relaxed">
            <h2 className="eyebrow mb-4">Delivery address</h2>
            <p>{order.firstName} {order.lastName}<br />{order.address}<br />{[order.area, order.city, order.state].filter(Boolean).join(", ")}</p>
            {order.landmark && <p className="mt-2 text-mute">Landmark: {order.landmark}</p>}
            {order.instructions && <p className="mt-1 text-mute">Instructions: {order.instructions}</p>}
            {order.trackingInfo && <p className="mt-4">Tracking: {order.trackingInfo}</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
