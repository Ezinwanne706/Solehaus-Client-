"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";

type P = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  variants: { size: number; stock: number }[];
};

export default function Purchase({ product }: { product: P }) {
  const { add } = useCart();
  const router = useRouter();

  const [size, setSize] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");

  const variant = product.variants.find((v) => v.size === size);
  const max = Math.min(variant?.stock ?? 1, 10);
  const soldOut = product.variants.every((v) => v.stock <= 0);

  const item = () =>
    variant && {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      size: variant.size,
      quantity: qty,
      unitPrice: product.price,
      maxStock: variant.stock,
    };

  const guard = () => {
    if (!variant) {
      setMsg("Select a size first.");
      return null;
    }

    setMsg("");
    return item();
  };

  return (
    <div className="mt-7 sm:mt-8">
      <p className="label !mb-3">Select Size (EU)</p>

      <div
        className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap"
        role="radiogroup"
        aria-label="Size"
      >
        {product.variants.map((v) => {
          const out = v.stock <= 0;

          return (
            <button
              key={v.size}
              type="button"
              role="radio"
              aria-checked={size === v.size}
              disabled={out}
              onClick={() => {
                setSize(v.size);
                setQty(1);
                setMsg("");
              }}
              className={`h-12 min-w-0 border px-2 text-sm transition sm:min-w-12 sm:px-3 ${
                size === v.size
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white hover:border-ink"
              } ${out ? "cursor-not-allowed text-[#c2bdb2] line-through" : ""}`}
            >
              {v.size}
            </button>
          );
        })}
      </div>

      {variant && (
        <p className="mt-3 text-sm text-mute" aria-live="polite">
          {variant.stock <= 3
            ? `Only ${variant.stock} left in this size`
            : "Available in this size"}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 sm:justify-start sm:gap-4">
        <p className="label !mb-0">Quantity</p>

        <div className="flex h-12 items-center border border-line bg-white">
          <button
            type="button"
            className="h-12 w-12 text-lg disabled:opacity-40"
            aria-label="Decrease quantity"
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
          >
            −
          </button>

          <span className="w-10 text-center text-sm" aria-live="polite">
            {qty}
          </span>

          <button
            type="button"
            className="h-12 w-12 text-lg disabled:opacity-40"
            aria-label="Increase quantity"
            disabled={!variant || qty >= max}
            onClick={() => setQty((q) => Math.min(max, q + 1))}
          >
            +
          </button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          className="btn-ghost w-full"
          disabled={soldOut}
          onClick={() => {
            const selected = guard();
            if (selected) {
              add(selected);
              setMsg("Added to your cart.");
            }
          }}
        >
          Add to cart
        </button>

        <button
          type="button"
          className="btn-primary w-full"
          disabled={soldOut}
          onClick={() => {
            const selected = guard();
            if (selected) {
              add(selected);
              router.push("/checkout");
            }
          }}
        >
          Buy now
        </button>
      </div>

      {msg && (
        <p role="status" className="mt-4 text-sm">
          {msg}{" "}
          {msg.startsWith("Added") && (
            <a href="/cart" className="underline">
              View cart
            </a>
          )}
        </p>
      )}
    </div>
  );
}

// "use client";
// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { useCart } from "@/components/CartProvider";

// type P = { id: string; slug: string; name: string; price: number; image: string | null; variants: { size: number; stock: number }[] };

// export default function Purchase({ product }: { product: P }) {
//   const { add } = useCart();
//   const router = useRouter();
//   const [size, setSize] = useState<number | null>(null);
//   const [qty, setQty] = useState(1);
//   const [msg, setMsg] = useState("");
//   const variant = product.variants.find((v) => v.size === size);
//   const max = Math.min(variant?.stock ?? 1, 10);

//   const item = () => variant && ({ productId: product.id, slug: product.slug, name: product.name, image: product.image, size: variant.size, quantity: qty, unitPrice: product.price, maxStock: variant.stock });
//   const guard = () => { if (!variant) { setMsg("Select a size first."); return null; } setMsg(""); return item(); };

//   return (
//     <div className="mt-8">
//       <div className="flex items-center justify-between"><p className="label !mb-3">Size (EU)</p></div>
//       <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
//         {product.variants.map((v) => {
//           const out = v.stock <= 0;
//           return (
//             <button key={v.size} role="radio" aria-checked={size === v.size} disabled={out} onClick={() => { setSize(v.size); setQty(1); setMsg(""); }}
//               className={`h-12 min-w-12 border px-3 text-sm transition ${size === v.size ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"} ${out ? "cursor-not-allowed text-[#c2bdb2] line-through hover:border-line" : ""}`}>{v.size}</button>
//           );
//         })}
//       </div>
//       {variant && <p className="mt-3 text-sm text-mute">{variant.stock <= 3 ? `Only ${variant.stock} left in this size` : "Available in this size"}</p>}

//       <div className="mt-6 flex items-center gap-4">
//         <p className="label !mb-0">Quantity</p>
//         <div className="flex items-center border border-line bg-white">
//           <button className="h-11 w-11" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
//           <span className="w-10 text-center text-sm" aria-live="polite">{qty}</span>
//           <button className="h-11 w-11" aria-label="Increase" disabled={!variant || qty >= max} onClick={() => setQty((q) => Math.min(max, q + 1))}>+</button>
//         </div>
//       </div>

//       <div className="mt-8 grid gap-3 sm:grid-cols-2">
//         <button className="btn-ghost" disabled={product.variants.every((v) => v.stock <= 0)} onClick={() => { const i = guard(); if (i) { add(i); setMsg("Added to your cart."); } }}>Add to cart</button>
//         <button className="btn-primary" disabled={product.variants.every((v) => v.stock <= 0)} onClick={() => { const i = guard(); if (i) { add(i); router.push("/checkout"); } }}>Buy now</button>
//       </div>
//       {msg && <p role="status" className="mt-4 text-sm">{msg} {msg.startsWith("Added") && <a href="/cart" className="underline">View cart</a>}</p>}
//     </div>
//   );
// }
