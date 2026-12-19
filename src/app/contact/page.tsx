"use client";
import { useState } from "react";
import { config } from "@/lib/config";

export default function ContactPage() {
  const phone = config.supportPhone;
  const wa = config.supportWhatsapp;
  const [f, setF] = useState({ name: "", email: "", phone: "", message: "" });
  const [state, setState] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setState(null);
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const d = await r.json();
      setState(r.ok ? { ok: true, text: "Message sent. We will reply as soon as possible. You can keep shopping — the store is always open." } : { ok: false, text: d.error ?? "Could not send." });
      if (r.ok) setF({ name: "", email: "", phone: "", message: "" });
    } catch { setState({ ok: false, text: "Network error. Please try again." }); }
    setBusy(false);
  };

  return (
    <div className="container-x grid gap-14 py-16 lg:grid-cols-2 lg:py-24">
      <div>
        <p className="eyebrow">Contact us</p>
        <h1 className="display mt-3 text-6xl">We answer personally</h1>
        <p className="mt-5 max-w-md text-mute">Sizing questions, delivery to a new area, or a receipt to re-send. Messages are attended to as soon as possible. Response times may vary, but you can shop and order at any hour.</p>
        <div className="mt-8 space-y-2">
          {phone && <p><a className="underline" href={`tel:${phone}`}>{phone}</a></p>}
          {wa && <p><a className="underline" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp ↗</a></p>}
        </div>
      </div>
      <form onSubmit={submit} className="grid gap-5">
        <div><label className="label" htmlFor="n">Name</label><input id="n" className="field" required value={f.name} onChange={set("name")} /></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" className="field" required value={f.email} onChange={set("email")} /></div>
          <div><label className="label" htmlFor="p">Phone (optional)</label><input id="p" type="tel" className="field" value={f.phone} onChange={set("phone")} /></div>
        </div>
        <div><label className="label" htmlFor="m">Message</label><textarea id="m" rows={6} className="field" required value={f.message} onChange={set("message")} /></div>
        {state && <p role={state.ok ? "status" : "alert"} className={`border p-3 text-sm ${state.ok ? "border-green-200 bg-green-50 text-green-900" : "border-red-200 bg-red-50 text-red-800"}`}>{state.text}</p>}
        <button className="btn-primary w-fit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      </form>
    </div>
  );
}
