"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Mounted once in the root layout. It remounts only on a full page load / refresh / reopen,
 * never on in-app navigation, so it plays exactly when required. It is skipped on critical
 * routes (cart, checkout, payment, order) so it can never interrupt a payment.
 * The storefront renders underneath, so the site loads in the background during the intro.
 */
const CRITICAL = /^\/(cart|checkout|payment|order)(\/|$)/;

export default function IntroOverlay() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"play" | "out" | "done">(CRITICAL.test(pathname) ? "done" : "play");
  const [simple, setSimple] = useState(false);

  useEffect(() => {
    if (CRITICAL.test(pathname)) setPhase("done");
  }, [pathname]);

  useEffect(() => {
    if (phase !== "play") return;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowPower = (nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2 || !!nav.connection?.saveData;
    const s = reduce || lowPower;
    setSimple(s);
    const ms = s ? 1500 : 3800;
    const t1 = setTimeout(() => setPhase("out"), ms);
    return () => clearTimeout(t1);
  }, [phase]);

  useEffect(() => {
    if (phase === "out") { const t = setTimeout(() => setPhase("done"), 700); return () => clearTimeout(t); }
  }, [phase]);

  useEffect(() => {
    if (phase === "done") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [phase]);

  if (phase === "done") return null;
  const letters = "SOLEHAUS".split("");

  return (
    <div className={`sh-intro ${phase === "out" ? "out" : ""} ${simple ? "sh-simple" : ""}`} role="dialog" aria-label="SOLEHAUS introduction">
      <button onClick={() => setPhase("out")} className="absolute right-5 top-5 z-10 border border-white/25 px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-white/80 transition hover:border-white hover:text-white sm:right-8 sm:top-8">
        Skip
      </button>
      <div className="sh-stage">
        <div className="sh-logo"><img src="/logo.jpg" alt="SOLEHAUS" width={260} height={260} /></div>
        <div className="sh-word" aria-hidden>
          {letters.map((l, i) => <span key={i} className={i >= 4 ? "haus" : ""} style={{ ["--i" as string]: i }}>{l}</span>)}
        </div>
        <div className="sh-word sh-reflect" aria-hidden>
          {letters.map((l, i) => <span key={i} className={i >= 4 ? "haus" : ""} style={{ ["--i" as string]: i }}>{l}</span>)}
        </div>
        <p className="sh-tag">Every step, a statement.</p>
      </div>
    </div>
  );
}
