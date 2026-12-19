"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { NIGERIAN_STATES, naira } from "@/lib/format";

const empty = { firstName: "", lastName: "", email: "", phone: "", whatsapp: "", state: "", city: "", area: "", address: "", landmark: "", instructions: "" };

export default function CheckoutPage() {
  const { items, subtotal, ready, clear } = useCart();
  const router = useRouter();
  const [f, setF] = useState(empty);
  const [fee, setFee] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sameWa, setSameWa] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  // Delivery charge always comes from the server's configured zones.
  useEffect(() => {
    if (!f.state) { setFee(null); return; }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      fetch("/api/delivery/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ state: f.state, city: f.city, area: f.area }) })
        .then((r) => r.json()).then((d) => setFee(typeof d.fee === "number" ? d.fee : null)).catch(() => setFee(null));
    }, 350);
    return () => clearTimeout(timer.current);
  }, [f.state, f.city, f.area]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, whatsapp: sameWa ? f.phone : f.whatsapp, items: items.map(({ productId, size, quantity }) => ({ productId, size, quantity })) }),
      });
      const d = await res.json();
      if (!res.ok) { setError(d.error ?? "Something went wrong."); setBusy(false); return; }
      clear();
      router.push(`/payment/${d.reference}?t=${d.token}`);
    } catch { setError("Network error. Please check your connection and try again."); setBusy(false); }
  };

  if (!ready) return <div className="container-x py-24" />;
  if (items.length === 0) return <div className="container-x py-28 text-center"><h1 className="display text-6xl">Nothing to check out</h1><Link href="/shop" className="btn-primary mt-8">Browse the collection</Link></div>;

  const Field = ({ k, label, type = "text", ...rest }: { k: keyof typeof empty; label: string; type?: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
    <div><label className="label" htmlFor={k}>{label}</label><input id={k} className="field" type={type} value={f[k]} onChange={set(k)} {...rest} /></div>
  );

  return (
    <form onSubmit={submit} className="container-x grid gap-12 py-16 lg:grid-cols-[1.5fr_1fr] lg:py-24">
      <div>
        <h1 className="display text-6xl">Checkout</h1>
        <p className="mt-3 text-mute">Guest checkout — no account required.</p>

        <h2 className="eyebrow mt-12">Your details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {Field({ k: "firstName", label: "First name", required: true, autoComplete: "given-name" })}
          {Field({ k: "lastName", label: "Last name", required: true, autoComplete: "family-name" })}
          <div className="sm:col-span-2">{Field({ k: "email", label: "Email address", type: "email", required: true, autoComplete: "email" })}</div>
          {Field({ k: "phone", label: "Phone number", type: "tel", required: true, autoComplete: "tel", inputMode: "tel" })}
          <div>
            {sameWa ? <div><p className="label">WhatsApp number</p><p className="field !border-transparent !bg-transparent !px-0 text-mute">Same as phone</p></div> : Field({ k: "whatsapp", label: "WhatsApp number", type: "tel", required: true, inputMode: "tel" })}
            <label className="mt-1 flex items-center gap-2 text-xs text-mute"><input type="checkbox" checked={sameWa} onChange={(e) => setSameWa(e.target.checked)} /> WhatsApp is the same number</label>
          </div>
        </div>

        <h2 className="eyebrow mt-12">Delivery</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="state">State</label>
            <select id="state" className="field" required value={f.state} onChange={set("state")}><option value="">Select state</option>{NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
          {Field({ k: "city", label: "City", required: true })}
          <div className="sm:col-span-2">{Field({ k: "area", label: "Area / neighbourhood" })}</div>
          <div className="sm:col-span-2"><label className="label" htmlFor="address">Full delivery address</label><textarea id="address" className="field" rows={3} required value={f.address} onChange={set("address")} /></div>
          {Field({ k: "landmark", label: "Nearest landmark" })}
          {Field({ k: "instructions", label: "Delivery instructions" })}
        </div>
        <p className="mt-6 text-sm text-mute">All orders are delivered to your address. There is no store collection.</p>
      </div>

      <aside className="h-fit border border-line bg-white p-8 lg:sticky lg:top-40">
        <p className="eyebrow">Order summary</p>
        <ul className="mt-6 space-y-4">
          {items.map((i) => (
            <li key={`${i.productId}:${i.size}`} className="flex gap-4 text-sm">
              {i.image && <img src={i.image} alt="" className="h-16 w-14 object-cover" />}
              <div className="flex-1"><p className="uppercase tracking-wide">{i.name}</p><p className="text-mute">EU {i.size} × {i.quantity}</p></div>
              <p>{naira(i.unitPrice * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-3 border-t border-line pt-6 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{naira(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{fee === null ? "Select your state" : naira(fee)}</dd></div>
          <div className="flex justify-between border-t border-line pt-4 text-lg"><dt>Total</dt><dd>{fee === null ? "—" : naira(subtotal + fee)}</dd></div>
        </dl>
        <p className="mt-3 text-xs text-mute">Final prices and stock are confirmed by our server when you place the order.</p>
        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button className="btn-primary mt-6 w-full" disabled={busy || fee === null}>{busy ? "Placing order…" : "Place order"}</button>
        <p className="mt-4 text-center text-xs text-mute">Next: pay by bank transfer and upload your receipt.</p>
      </aside>
    </form>
  );
}
