"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useLiveOrder } from "@/components/useLiveOrder";
import CopyButton from "@/components/CopyButton";
import { naira, PAYMENT_LABEL } from "@/lib/format";

export default function PaymentPage({ params }: { params: { ref: string } }) {
  const token = useSearchParams().get("t");
  const router = useRouter();
  const { order, error } = useLiveOrder(params.ref, token);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // The moment the server records admin approval, move to the confirmation experience (no refresh).
  useEffect(() => {
    if (order?.paymentStatus === "PAYMENT_CONFIRMED") router.replace(`/order/${params.ref}?t=${token}&play=1`);
  }, [order?.paymentStatus, params.ref, token, router]);

  if (error || !token) return <div className="container-x py-28 text-center"><h1 className="display text-5xl">Order not found</h1><p className="mt-3 text-mute">Use the link from your order, or track it with your reference and phone number.</p><Link href="/track" className="btn-primary mt-8">Track my order</Link></div>;
  if (!order) return <div className="container-x py-28 text-center text-mute">Loading your order…</div>;

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { setMsg({ ok: false, text: "Choose your receipt (JPG, PNG or PDF)." }); return; }
    setBusy(true); setMsg(null);
    const fd = new FormData(); fd.append("receipt", file); fd.append("t", token);
    try {
      const r = await fetch(`/api/orders/${params.ref}/receipt`, { method: "POST", body: fd });
      const d = await r.json();
      setMsg(r.ok ? { ok: true, text: "Receipt received. Your payment is now awaiting admin verification — this page updates automatically." } : { ok: false, text: d.error ?? "Upload failed." });
      if (r.ok) setFile(null);
    } catch { setMsg({ ok: false, text: "Network error. Please try again." }); }
    setBusy(false);
  };

  const b = order.bank;
  const submitted = order.paymentStatus === "RECEIPT_SUBMITTED";
  const Row = ({ k, v, copy }: { k: string; v: string; copy?: boolean }) => (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 py-4"><div><p className="text-[11px] uppercase tracking-[0.25em] text-white/45">{k}</p><p className="mt-1 text-lg">{v}</p></div>{copy && <CopyButton value={v.replace(/[^\d]/g, "") || v} label="Copy" />}</div>
  );

  return (
    <div className="container-x py-16 lg:py-24">
      <p className="eyebrow">Order {order.reference}</p>
      <h1 className="display mt-3 text-5xl sm:text-6xl">Pay by bank transfer</h1>
      <p className="mt-4 max-w-xl text-mute">Your order is saved. Transfer the exact amount below, then upload your receipt. Uploading a receipt does not mark the order as paid — we confirm it after checking our account.</p>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {b ? (
            <div className="bg-ink p-8 text-white sm:p-10">
              <p className="text-[11px] uppercase tracking-[0.3em] text-sand">Transfer exactly</p>
              <p className="mt-2 font-display text-6xl">{naira(order.total)}</p>
              <div className="mt-6">
                <Row k="Bank" v={b.bankName} /><Row k="Account name" v={b.accountName} />
                <div className="flex items-center justify-between gap-4 border-b border-white/10 py-4"><div><p className="text-[11px] uppercase tracking-[0.25em] text-white/45">Account number</p><p className="mt-1 text-2xl tracking-widest">{b.accountNumber}</p></div><CopyButton value={b.accountNumber} label="Copy number" /></div>
                <div className="flex items-center justify-between gap-4 py-4"><div><p className="text-[11px] uppercase tracking-[0.25em] text-white/45">Order number (use as narration)</p><p className="mt-1 text-lg tracking-widest">{order.reference}</p></div><CopyButton value={order.reference} label="Copy ref" /></div>
              </div>
            </div>
          ) : <div className="border border-line bg-white p-8">Bank details are no longer needed for this order.</div>}

          <ol className="mt-8 list-decimal space-y-3 pl-5 text-mute">
            <li>Open your banking app and send exactly <b className="text-ink">{naira(order.total)}</b> to the account above.</li>
            <li>Put <b className="text-ink">{order.reference}</b> in the narration or remark if your bank allows it.</li>
            <li>Take a screenshot or save the receipt, then upload it here.</li>
            <li>We confirm the transfer in our account. This page then updates by itself.</li>
          </ol>
        </div>

        <div className="h-fit border border-line bg-white p-8">
          <p className="eyebrow">Status</p>
          <p className="mt-2 font-display text-2xl uppercase">{PAYMENT_LABEL[order.paymentStatus]}</p>
          {order.paymentStatus === "PAYMENT_REJECTED" && <p className="mt-2 text-sm text-red-800">We could not verify your transfer. Upload a clearer receipt or contact us.</p>}
          <form onSubmit={upload} className="mt-6">
            <label className="label" htmlFor="receipt">{submitted ? "Upload another receipt" : "Upload payment receipt"}</label>
            <input id="receipt" type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="field file:mr-4 file:border-0 file:bg-ink file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-widest file:text-white" />
            <p className="mt-2 text-xs text-mute">JPG, JPEG, PNG or PDF · up to 8 MB</p>
            <button className="btn-primary mt-5 w-full" disabled={busy}>{busy ? "Uploading…" : "Submit receipt"}</button>
          </form>
          {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-4 border p-3 text-sm ${msg.ok ? "border-green-200 bg-green-50 text-green-900" : "border-red-200 bg-red-50 text-red-800"}`}>{msg.text}</p>}
          {submitted && !msg && <p role="status" className="mt-4 border border-green-200 bg-green-50 p-3 text-sm text-green-900">Receipt submitted — awaiting admin verification.</p>}
          <p className="mt-6 text-sm text-mute">Save this link to come back anytime: <Link className="underline" href={`/order/${order.reference}?t=${token}`}>order page</Link>. You can also use <Link className="underline" href="/track">Track my order</Link>.</p>
        </div>
      </div>
    </div>
  );
}
