"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TrackPage() {
  const router = useRouter();
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference, phone }) });
      const d = await r.json();
      if (!r.ok) { setErr(d.error ?? "Could not find that order."); setBusy(false); return; }
      router.push(`/order/${d.reference}?t=${d.token}`);
    } catch { setErr("Network error. Please try again."); setBusy(false); }
  };

  return (
    <div className="container-x py-16 lg:py-24">
      <p className="eyebrow">Track my order</p>
      <h1 className="display mt-3 text-6xl">Where is my pair?</h1>
      <p className="mt-4 max-w-xl text-mute">No account needed. Enter the order reference from your confirmation and the phone number you used at checkout.</p>
      <form onSubmit={submit} className="mt-10 grid max-w-xl gap-5">
        <div><label className="label" htmlFor="ref">Order reference</label><input id="ref" className="field uppercase" placeholder="SH-XXXXXXXX" value={reference} onChange={(e) => setReference(e.target.value)} required /></div>
        <div><label className="label" htmlFor="ph">Phone number used at checkout</label><input id="ph" className="field" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
        {err && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-800">{err}</p>}
        <button className="btn-primary w-fit" disabled={busy}>{busy ? "Checking…" : "Track order"}</button>
      </form>
    </div>
  );
}
