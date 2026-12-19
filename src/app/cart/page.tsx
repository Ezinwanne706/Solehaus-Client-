"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { naira } from "@/lib/format";

type Check = Record<string, { price: number; stock: number; available: boolean }>;

export default function CartPage() {
  const { items, ready, setQty, remove, replaceAll } = useCart();
  const [check, setCheck] = useState<Check>({});
  const [loaded, setLoaded] = useState(false);

  // Re-validate price and stock against the database whenever the cart opens.
  useEffect(() => {
    if (!ready || items.length === 0) { setLoaded(true); return; }
    fetch("/api/cart/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: items.map(({ productId, size, quantity }) => ({ productId, size, quantity })) }) })
      .then((r) => r.json())
      .then((d: { lines: { productId: string; size: number; price: number; stock: number; available: boolean }[] }) => {
        const m: Check = {}; d.lines.forEach((l) => (m[`${l.productId}:${l.size}`] = l));
        setCheck(m);
        replaceAll(items.map((i) => { const l = m[`${i.productId}:${i.size}`]; return l ? { ...i, unitPrice: l.price || i.unitPrice, maxStock: l.stock, quantity: Math.max(1, Math.min(i.quantity, l.stock || i.quantity)) } : i; }));
      }).catch(() => {}).finally(() => setLoaded(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const unavailable = items.some((i) => check[`${i.productId}:${i.size}`] && !check[`${i.productId}:${i.size}`].available);
  const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);

  if (!ready) return <div className="container-x py-24" />;
  if (items.length === 0) return (
    <div className="container-x py-28 text-center"><h1 className="display text-6xl">Your cart is empty</h1><p className="mt-4 text-mute">Pairs you add will wait here.</p><Link href="/shop" className="btn-primary mt-8">Browse the collection</Link></div>
  );

  return (
    <div className="container-x py-16 lg:py-24">
      <h1 className="display text-6xl">Your cart</h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => {
            const c = check[`${i.productId}:${i.size}`];
            return (
              <li key={`${i.productId}:${i.size}`} className="flex gap-5 py-6">
                {i.image && <img src={i.image} alt="" className="h-28 w-24 object-cover" />}
                <div className="flex-1">
                  <Link href={`/product/${i.slug}`} className="text-sm uppercase tracking-wide">{i.name}</Link>
                  <p className="mt-1 text-sm text-mute">Size EU {i.size} · {naira(i.unitPrice)}</p>
                  {c && !c.available && <p role="alert" className="mt-2 text-sm text-red-700">This size is no longer available. Remove it to continue.</p>}
                  <div className="mt-4 flex items-center gap-5">
                    <div className="flex items-center border border-line bg-white">
                      <button className="h-10 w-10" aria-label="Decrease quantity" onClick={() => setQty(i.productId, i.size, i.quantity - 1)}>−</button>
                      <span className="w-8 text-center text-sm">{i.quantity}</span>
                      <button className="h-10 w-10" aria-label="Increase quantity" disabled={i.quantity >= i.maxStock} onClick={() => setQty(i.productId, i.size, i.quantity + 1)}>+</button>
                    </div>
                    <button onClick={() => remove(i.productId, i.size)} className="text-xs uppercase tracking-[0.2em] text-mute underline-offset-4 hover:underline">Remove</button>
                  </div>
                </div>
                <p className="text-sm">{naira(i.unitPrice * i.quantity)}</p>
              </li>
            );
          })}
        </ul>
        <aside className="h-fit border border-line bg-white p-8">
          <p className="eyebrow">Order summary</p>
          <div className="mt-6 flex justify-between"><span>Subtotal</span><span>{naira(subtotal)}</span></div>
          <p className="mt-2 text-sm text-mute">Delivery is calculated at checkout from your location.</p>
          <Link href="/checkout" aria-disabled={unavailable || !loaded} className={`btn-primary mt-8 w-full ${unavailable ? "pointer-events-none opacity-50" : ""}`}>Checkout as guest</Link>
          <p className="mt-4 text-center text-xs text-mute">No account needed.</p>
        </aside>
      </div>
    </div>
  );
}
