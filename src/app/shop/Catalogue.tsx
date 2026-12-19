import { Suspense } from "react";
import { getProducts } from "@/lib/catalogue";
import ProductCard from "@/components/ProductCard";
import FilterBar from "./FilterBar";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v?: string) => (v && /^\d+$/.test(v) ? parseInt(v, 10) : undefined);

export default async function Catalogue({ title, eyebrow, blurb, category, onlyNew, searchParams }: {
  title: string; eyebrow: string; blurb?: string; category?: string; onlyNew?: boolean; searchParams: SP;
}) {
  const products = await getProducts({
    category: category ?? one(searchParams.category),
    q: one(searchParams.q)?.slice(0, 80),
    min: num(one(searchParams.min)), max: num(one(searchParams.max)), size: num(one(searchParams.size)),
    inStock: one(searchParams.stock) === "in",
    isNew: onlyNew || one(searchParams.new) === "1",
    sort: (one(searchParams.sort) as "price-asc" | "price-desc" | undefined) || "newest",
  });
  return (
    <div className="container-x py-16 lg:py-24">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display mt-3 text-6xl sm:text-7xl">{title}</h1>
      {blurb && <p className="mt-4 max-w-xl text-mute">{blurb}</p>}
      <div className="mt-12"><Suspense><FilterBar showCategory={!category} /></Suspense></div>
      {products.length === 0 ? (
        <div className="border border-dashed border-line py-24 text-center"><p className="font-display text-2xl uppercase">No pairs match</p><p className="mt-2 text-mute">Try removing a filter or searching for something else.</p></div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      )}
    </div>
  );
}
