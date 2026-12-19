"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartItem = {
  productId: string; slug: string; name: string; image: string | null;
  size: number; quantity: number; unitPrice: number; maxStock: number;
};

type CartCtx = {
  items: CartItem[]; count: number; subtotal: number; ready: boolean;
  add: (item: CartItem) => void;
  setQty: (productId: string, size: number, qty: number) => void;
  remove: (productId: string, size: number) => void;
  replaceAll: (items: CartItem[]) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "solehaus-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setItems(JSON.parse(raw)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, ready]);

  const add = useCallback((item: CartItem) => {
    setItems((cur) => {
      const ex = cur.find((i) => i.productId === item.productId && i.size === item.size);
      if (!ex) return [...cur, { ...item, quantity: Math.min(item.quantity, item.maxStock) }];
      return cur.map((i) => i === ex ? { ...i, maxStock: item.maxStock, quantity: Math.min(i.quantity + item.quantity, item.maxStock) } : i);
    });
  }, []);
  const setQty = useCallback((productId: string, size: number, qty: number) =>
    setItems((cur) => cur.map((i) => i.productId === productId && i.size === size ? { ...i, quantity: Math.max(1, Math.min(qty, i.maxStock)) } : i)), []);
  const remove = useCallback((productId: string, size: number) =>
    setItems((cur) => cur.filter((i) => !(i.productId === productId && i.size === size))), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartCtx>(() => ({
    items, ready, add, setQty, remove, clear, replaceAll: setItems,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: items.reduce((n, i) => n + i.quantity * i.unitPrice, 0),
  }), [items, ready, add, setQty, remove, clear]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
