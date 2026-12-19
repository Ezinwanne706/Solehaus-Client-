"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46];

export default function FilterBar({ showCategory }: { showCategory: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp.toString());
    v ? n.set(k, v) : n.delete(k);
    router.replace(`${path}?${n.toString()}`, { scroll: false });
  };

  const sel = "field !py-3 min-w-0 w-full";

  return (
    <div className="mb-10 border-y border-line py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          defaultValue={sp.get("q") ?? ""}
          onKeyDown={(e) =>
            e.key === "Enter" && set("q", (e.target as HTMLInputElement).value)
          }
          onBlur={(e) =>
            e.target.value !== (sp.get("q") ?? "") && set("q", e.target.value)
          }
          placeholder="Search footwear"
          className="field w-full min-w-0 sm:max-w-sm"
          aria-label="Search footwear"
        />

        <button
          type="button"
          className="btn-ghost w-full !py-3 sm:w-auto lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          {open ? "Close Filters" : "Filters"}
        </button>
      </div>

      <div
        className={`${
          open ? "grid" : "hidden"
        } mt-4 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid lg:grid-cols-6`}
      >
        {showCategory && (
          <select
            className={sel}
            aria-label="Category"
            value={sp.get("category") ?? ""}
            onChange={(e) => set("category", e.target.value)}
          >
            <option value="">All categories</option>
            {["sneakers", "sandals", "slides", "formal", "casual"].map((c) => (
              <option key={c} value={c}>
                {c[0].toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        )}

        <select
          className={sel}
          aria-label="Size"
          value={sp.get("size") ?? ""}
          onChange={(e) => set("size", e.target.value)}
        >
          <option value="">Any size</option>
          {SIZES.map((s) => (
            <option key={s} value={s}>
              EU {s}
            </option>
          ))}
        </select>

        <input
          className={sel}
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="Min ₦"
          aria-label="Minimum price"
          defaultValue={sp.get("min") ?? ""}
          onBlur={(e) => set("min", e.target.value)}
        />

        <input
          className={sel}
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="Max ₦"
          aria-label="Maximum price"
          defaultValue={sp.get("max") ?? ""}
          onBlur={(e) => set("max", e.target.value)}
        />

        <select
          className={sel}
          aria-label="Availability"
          value={sp.get("stock") ?? ""}
          onChange={(e) => set("stock", e.target.value)}
        >
          <option value="">All availability</option>
          <option value="in">In stock only</option>
        </select>

        <select
          className={sel}
          aria-label="Sort"
          value={sp.get("sort") ?? ""}
          onChange={(e) => set("sort", e.target.value)}
        >
          <option value="">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      <label className="mt-4 flex min-h-10 items-center gap-2 text-sm text-mute">
        <input
          type="checkbox"
          checked={sp.get("new") === "1"}
          onChange={(e) => set("new", e.target.checked ? "1" : "")}
        />
        New arrivals only
      </label>
    </div>
  );
}

// "use client";
// import { usePathname, useRouter, useSearchParams } from "next/navigation";
// import { useState } from "react";

// const SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46];

// export default function FilterBar({ showCategory }: { showCategory: boolean }) {
//   const router = useRouter(); const path = usePathname(); const sp = useSearchParams();
//   const [open, setOpen] = useState(false);
//   const set = (k: string, v: string) => {
//     const n = new URLSearchParams(sp.toString());
//     v ? n.set(k, v) : n.delete(k);
//     router.replace(`${path}?${n.toString()}`, { scroll: false });
//   };
//   const sel = "field !py-3";
//   return (
//     <div className="mb-10 border-y border-line py-4">
//       <div className="flex items-center justify-between gap-3">
//         <input defaultValue={sp.get("q") ?? ""} onKeyDown={(e) => e.key === "Enter" && set("q", (e.target as HTMLInputElement).value)} onBlur={(e) => e.target.value !== (sp.get("q") ?? "") && set("q", e.target.value)} placeholder="Search footwear" className="field max-w-sm" aria-label="Search footwear" />
//         <button className="btn-ghost !py-3 lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open}>Filters</button>
//       </div>
//       <div className={`${open ? "grid" : "hidden"} mt-4 gap-3 sm:grid-cols-2 lg:grid lg:grid-cols-6`}>
//         {showCategory && (
//           <select className={sel} aria-label="Category" value={sp.get("category") ?? ""} onChange={(e) => set("category", e.target.value)}>
//             <option value="">All categories</option>
//             {["sneakers", "sandals", "slides", "formal", "casual"].map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
//           </select>
//         )}
//         <select className={sel} aria-label="Size" value={sp.get("size") ?? ""} onChange={(e) => set("size", e.target.value)}>
//           <option value="">Any size</option>{SIZES.map((s) => <option key={s} value={s}>EU {s}</option>)}
//         </select>
//         <input className={sel} type="number" min={0} inputMode="numeric" placeholder="Min ₦" aria-label="Minimum price" defaultValue={sp.get("min") ?? ""} onBlur={(e) => set("min", e.target.value)} />
//         <input className={sel} type="number" min={0} inputMode="numeric" placeholder="Max ₦" aria-label="Maximum price" defaultValue={sp.get("max") ?? ""} onBlur={(e) => set("max", e.target.value)} />
//         <select className={sel} aria-label="Availability" value={sp.get("stock") ?? ""} onChange={(e) => set("stock", e.target.value)}>
//           <option value="">All availability</option><option value="in">In stock only</option>
//         </select>
//         <select className={sel} aria-label="Sort" value={sp.get("sort") ?? ""} onChange={(e) => set("sort", e.target.value)}>
//           <option value="">Newest first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
//         </select>
//       </div>
//       <label className="mt-4 flex items-center gap-2 text-sm text-mute"><input type="checkbox" checked={sp.get("new") === "1"} onChange={(e) => set("new", e.target.checked ? "1" : "")} /> New arrivals only</label>
//     </div>
//   );
// }
