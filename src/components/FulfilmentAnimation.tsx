"use client";
import { useEffect, useState } from "react";

/**
 * Visual representation of the order moving into fulfilment. It never claims the parcel has shipped:
 * the final scene says fulfilment is beginning; dispatch/delivery come only from real admin updates.
 * Pure CSS 3D + SVG (no WebGL), so it stays light on phones. Reduced motion gets a static summary.
 */
const DURATIONS = [2800, 5200, 3600, 4200]; // scenes 1-4, then scene 5 stays

export default function FulfilmentAnimation({ reference, images, onClose }: { reference: string; images: string[]; onClose: () => void }) {
  const [scene, setScene] = useState(1);
  const [reduced, setReduced] = useState(false);

  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => {
    if (reduced || scene >= 5) return;
    const t = setTimeout(() => setScene((s) => s + 1), DURATIONS[scene - 1]);
    return () => clearTimeout(t);
  }, [scene, reduced]);

  const shots = (images.length ? images : [""]).slice(0, 3);
  const W = 190, H = 110, D = 140;

  if (reduced) {
    return (
      <div role="status" className="bg-ink p-8 text-white sm:p-12">
        <p className="text-[11px] uppercase tracking-[0.3em] text-sand">Payment confirmed</p>
        <ul className="mt-5 space-y-2 text-white/80"><li>Your pair is being prepared and packed.</li><li>Next we load the package for delivery.</li><li>Fulfilment is beginning for order <b className="text-white">{reference}</b>.</li></ul>
        <p className="mt-5 text-sm text-white/55">Your parcel is marked dispatched only after we confirm it.</p>
        <button onClick={onClose} className="btn-ghost mt-6 border-white/30 text-white">Close</button>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#2a251c,#0c0c0c_70%)] text-white" style={{ aspectRatio: "16 / 9", minHeight: 320 }} aria-live="polite">
      <button onClick={onClose} className="absolute right-4 top-4 z-20 border border-white/25 px-3 py-1.5 text-[10px] uppercase tracking-[0.25em] text-white/75 hover:text-white">Skip</button>

      {scene === 1 && (
        <div key="s1" className="ff-scene">
          <div className="text-center">
            <svg width="120" height="120" viewBox="0 0 120 120" className="mx-auto" aria-hidden>
              <circle className="ff-ring" cx="60" cy="60" r="54" fill="none" stroke="#d4a94c" strokeWidth="3" />
              <path className="ff-check" d="M36 62l16 16 32-36" fill="none" stroke="#faf9f7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h3 className="display mt-6 text-4xl sm:text-6xl">Payment confirmed</h3>
            <p className="mt-3 text-white/60">Thank you. We have verified your transfer.</p>
          </div>
        </div>
      )}

      {scene === 2 && (
        <div key="s2" className="ff-scene ff-scene3d">
          <div style={{ transform: "translateY(24px)" }}>
            <div className="ff-box">
              {/* five faces of the open box + animated lid */}
              <div className="ff-face" style={{ width: W, height: H, transform: `translate(-50%,-50%) translateZ(${D / 2}px)` }}>
                <span className="absolute inset-0 grid place-items-center font-display text-xl tracking-widest text-ink/70">SOLEHAUS</span>
              </div>
              <div className="ff-face" style={{ width: W, height: H, transform: `translate(-50%,-50%) rotateY(180deg) translateZ(${D / 2}px)` }} />
              <div className="ff-face" style={{ width: D, height: H, transform: `translate(-50%,-50%) rotateY(90deg) translateZ(${W / 2}px)`, filter: "brightness(.88)" }} />
              <div className="ff-face" style={{ width: D, height: H, transform: `translate(-50%,-50%) rotateY(-90deg) translateZ(${W / 2}px)`, filter: "brightness(.88)" }} />
              <div className="ff-face" style={{ width: W, height: D, transform: `translate(-50%,-50%) rotateX(-90deg) translateZ(${H / 2}px)`, filter: "brightness(.7)" }} />
              {shots.map((src, i) => (
                <div key={i} className="ff-card" style={{ ["--i" as string]: i, left: (i - (shots.length - 1) / 2) * 36, backgroundImage: src ? `url(${src})` : undefined, backgroundColor: "#ece8e0" }} />
              ))}
              <div className="ff-face ff-lid" style={{ width: W, height: D, ["--h" as string]: `${H / 2}px` } as React.CSSProperties}>
                <span className="absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 bg-[#f2ead8]/70" />
              </div>
            </div>
          </div>
          <p className="absolute bottom-5 left-0 right-0 text-center text-sm uppercase tracking-[0.25em] text-white/70">Your pair is being prepared and packed</p>
        </div>
      )}

      {(scene === 3 || scene === 4) && (
        <div key={`s${scene}`} className={`ff-scene ${scene === 4 ? "ff-pan" : ""}`}>
          <svg viewBox="0 0 800 450" className="h-full w-full" aria-hidden preserveAspectRatio="xMidYMid slice">
            <defs><clipPath id="outside"><rect x="0" y="0" width="318" height="450" /></clipPath></defs>
            <rect width="800" height="450" fill="none" />
            <g className="ff-skyline" opacity=".18" fill="#d4a94c">{Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 90 - 100} y={170 - ((i * 37) % 70)} width={50 + ((i * 13) % 30)} height={200} />)}</g>
            <rect y="330" width="800" height="120" fill="#141210" />
            <g className="ff-road" stroke="#4b463c" strokeWidth="4">{Array.from({ length: 16 }).map((_, i) => <line key={i} x1={i * 60 - 60} y1="395" x2={i * 60 - 30} y2="395" />)}</g>
            <ellipse cx="480" cy="345" rx="190" ry="10" fill="#000" opacity=".5" />
            <g className={scene === 4 ? "ff-drive" : ""}>
              {/* van faces right: cargo at left, cab at right, rear opening at x=300 */}
              <rect x="300" y="195" width="260" height="140" rx="8" fill="#f2ede2" />
              <rect x="560" y="235" width="110" height="100" rx="10" fill="#e6dfd0" />
              <path d="M560 235 L610 235 L660 280 L560 280Z" fill="#2b2a28" />
              <rect x="300" y="310" width="370" height="25" fill="#0c0c0c" />
              <text x="430" y="272" textAnchor="middle" fontFamily="Impact, sans-serif" fontSize="34" fill="#0c0c0c" letterSpacing="3">SOLE<tspan fill="#b99339">HAUS</tspan></text>
              <rect x="300" y="195" width="10" height="140" fill="#cfc7b4" />
              {[390, 610].map((cx) => (
                <g key={cx}><circle cx={cx} cy="338" r="30" fill="#0c0c0c" /><g className={`ff-wheel ${scene === 4 ? "fast" : ""}`}><circle cx={cx} cy="338" r="14" fill="#8d8575" /><rect x={cx - 2} y="326" width="4" height="24" fill="#0c0c0c" /></g></g>
              ))}
              {scene === 3 && (
                <g clipPath="url(#outside)"><g className="ff-pack"><rect x="130" y="270" width="84" height="64" fill="#b99f72" stroke="#7d6a45" /><rect x="164" y="270" width="16" height="64" fill="#f2ead8" opacity=".8" /></g></g>
              )}
            </g>
          </svg>
          <p className="absolute bottom-5 left-0 right-0 text-center text-sm uppercase tracking-[0.25em] text-white/70">{scene === 3 ? "Your package is loaded for delivery" : "Preparing to leave our shelf"}</p>
        </div>
      )}

      {scene === 5 && (
        <div key="s5" className="ff-scene">
          <div className="px-6 text-center">
            <p className="text-[11px] uppercase tracking-[0.3em] text-sand">Order reference</p>
            <p className="display mt-3 text-5xl sm:text-7xl">{reference}</p>
            <p className="mx-auto mt-5 max-w-md text-white/70">Fulfilment is beginning. We will update this page and email you at each real step: processing, dispatch and delivery.</p>
            <button onClick={onClose} className="btn-ghost mt-8 border-white/30 text-white">View order details</button>
          </div>
        </div>
      )}
    </div>
  );
}
