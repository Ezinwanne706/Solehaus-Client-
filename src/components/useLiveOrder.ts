"use client";
import { useEffect, useRef, useState } from "react";
import type { PublicOrder } from "@/lib/order-access";

/**
 * Live order state. Primary channel: Server-Sent Events (server pushes when the DB row changes).
 * Fallback: polling every 6s if the stream drops. Nothing here lets the client change a status.
 */
export function useLiveOrder(reference: string, token: string | null) {
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [error, setError] = useState(false);
  const prevPayment = useRef<string | null>(null);
  const [justConfirmed, setJustConfirmed] = useState(false);

  useEffect(() => {
    if (!token) { setError(true); return; }
    let es: EventSource | null = null;
    let poll: ReturnType<typeof setInterval> | null = null;
    let dead = false;

    const apply = (o: PublicOrder) => {
      if (dead) return;
      if (prevPayment.current && prevPayment.current !== "PAYMENT_CONFIRMED" && o.paymentStatus === "PAYMENT_CONFIRMED") setJustConfirmed(true);
      prevPayment.current = o.paymentStatus;
      setOrder(o); setError(false);
    };
    const fetchOnce = () =>
      fetch(`/api/orders/${reference}?t=${encodeURIComponent(token)}`, { cache: "no-store" })
        .then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then(apply).catch(() => !dead && setError(true));

    fetchOnce();
    const startPolling = () => { if (!poll) poll = setInterval(fetchOnce, 6000); };
    if (typeof EventSource !== "undefined") {
      es = new EventSource(`/api/orders/${reference}/stream?t=${encodeURIComponent(token)}`);
      es.addEventListener("order", (e) => apply(JSON.parse((e as MessageEvent).data)));
      es.onerror = () => startPolling(); // EventSource auto-reconnects; polling covers the gap
      es.onopen = () => { if (poll) { clearInterval(poll); poll = null; } };
    } else startPolling();

    return () => { dead = true; es?.close(); if (poll) clearInterval(poll); };
  }, [reference, token]);

  return { order, error, justConfirmed, clearConfirmed: () => setJustConfirmed(false) };
}
