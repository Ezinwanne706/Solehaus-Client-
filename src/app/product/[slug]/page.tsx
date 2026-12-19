import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct } from "@/lib/catalogue";
import { naira, CATEGORY_LABEL } from "@/lib/format";
import Purchase from "./Purchase";
import Gallery from "./Gallery";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const p = await getProduct(params.slug);

  return p
    ? {
        title: p.name,
        description: p.description.slice(0, 150),
        openGraph: {
          images: p.images[0] ? [p.images[0].url] : [],
        },
      }
    : {};
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const p = await getProduct(params.slug);

  if (!p) notFound();

  const total = p.variants.reduce((n, v) => n + Math.max(0, v.stock), 0);

  return (
    <div className="container-x grid grid-cols-1 gap-7 py-6 sm:gap-10 sm:py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
      <div className="min-w-0">
        <Gallery
          images={p.images.map((i) => ({
            url: i.url,
            alt: i.alt || p.name,
          }))}
        />
      </div>

      <div className="min-w-0 lg:sticky lg:top-40 lg:self-start">
        <p className="eyebrow">{CATEGORY_LABEL[p.category]}</p>

        <h1 className="display mt-3 text-4xl sm:text-5xl lg:text-6xl">
          {p.name}
        </h1>

        <p className="mt-4 text-xl sm:text-2xl">{naira(p.price)}</p>

        <p className="mt-2 text-sm text-mute">
          {total > 0
            ? total <= 5
              ? `Only ${total} pairs left`
              : "In stock"
            : "Currently sold out"}
        </p>

        <p className="mt-6 text-sm leading-relaxed text-mute sm:mt-8 sm:text-base">
          {p.description}
        </p>

        <div className="mt-6 sm:mt-8">
          <Purchase
            product={{
              id: p.id,
              slug: p.slug,
              name: p.name,
              price: p.price,
              image: p.images[0]?.url ?? null,
              variants: p.variants.map((v) => ({
                size: v.size,
                stock: v.stock,
              })),
            }}
          />
        </div>

        <ul className="mt-8 space-y-3 border-t border-line pt-5 text-sm leading-relaxed text-mute sm:mt-10 sm:pt-6">
          <li>Pay by bank transfer — no account needed.</li>
          <li>Delivery fee is calculated at checkout from your location.</li>
          <li>Order any time: our store is open 24/7.</li>
        </ul>
      </div>
    </div>
  );
}

// import { notFound } from "next/navigation";
// import type { Metadata } from "next";
// import { getProduct } from "@/lib/catalogue";
// import { naira, CATEGORY_LABEL } from "@/lib/format";
// import Purchase from "./Purchase";
// import Gallery from "./Gallery";

// export const dynamic = "force-dynamic";

// export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
//   const p = await getProduct(params.slug);
//   return p ? { title: p.name, description: p.description.slice(0, 150), openGraph: { images: p.images[0] ? [p.images[0].url] : [] } } : {};
// }

// export default async function ProductPage({ params }: { params: { slug: string } }) {
//   const p = await getProduct(params.slug);
//   if (!p) notFound();
//   const total = p.variants.reduce((n, v) => n + Math.max(0, v.stock), 0);
//   return (
//     <div className="container-x grid gap-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
//       <Gallery images={p.images.map((i) => ({ url: i.url, alt: i.alt || p.name }))} />
//       <div className="lg:sticky lg:top-40 lg:self-start">
//         <p className="eyebrow">{CATEGORY_LABEL[p.category]}</p>
//         <h1 className="display mt-3 text-5xl sm:text-6xl">{p.name}</h1>
//         <p className="mt-5 text-2xl">{naira(p.price)}</p>
//         <p className="mt-3 text-sm text-mute">{total > 0 ? (total <= 5 ? `Only ${total} pairs left` : "In stock") : "Currently sold out"}</p>
//         <p className="mt-8 leading-relaxed text-mute">{p.description}</p>
//         <Purchase product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0]?.url ?? null, variants: p.variants.map((v) => ({ size: v.size, stock: v.stock })) }} />
//         <ul className="mt-10 space-y-2 border-t border-line pt-6 text-sm text-mute">
//           <li>Pay by bank transfer — no account needed.</li>
//           <li>Delivery fee is calculated at checkout from your location.</li>
//           <li>Order any time: our store is open 24/7.</li>
//         </ul>
//       </div>
//     </div>
//   );
// }
