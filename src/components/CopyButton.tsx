"use client";
import { useState } from "react";

export default function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); }
    catch { const t = document.createElement("textarea"); t.value = value; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    setDone(true); setTimeout(() => setDone(false), 2000);
  };
  return (
    <button type="button" onClick={copy} className="border border-line px-3 py-2 text-[10px] uppercase tracking-[0.2em] transition hover:border-ink" aria-live="polite">
      {done ? "Copied" : label}
    </button>
  );
}
