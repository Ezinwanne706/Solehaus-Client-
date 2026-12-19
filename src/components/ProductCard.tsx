import Link from "next/link";
import { naira, CATEGORY_LABEL } from "@/lib/format";
import type { CatalogueProduct } from "@/lib/catalogue";

export default function ProductCard({ p }: { p: CatalogueProduct }) {
  const available = p.variants.some((v) => v.stock > 0);
  return (
    <Link href={`/product/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#ece8e0]">
        {p.images[0] && <img src={p.images[0].url} alt={p.images[0].alt || p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
        {p.isNew && <span className="absolute left-0 top-0 bg-ink px-4 py-2.5 text-[10px] uppercase tracking-[0.25em] text-white">New</span>}
        {!available && <span className="absolute inset-x-0 bottom-0 bg-white/90 py-3 text-center text-[10px] uppercase tracking-[0.25em]">Sold out</span>}
      </div>
      <p className="eyebrow mt-4">{CATEGORY_LABEL[p.category]}</p>
      <h3 className="mt-2 text-[15px] uppercase tracking-wide">{p.name}</h3>
      <p className="mt-1 text-sm text-mute">{naira(p.price)}</p>
    </Link>
  );
}
