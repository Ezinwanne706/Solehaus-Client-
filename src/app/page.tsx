import Link from "next/link";
import { getHomeData } from "@/lib/catalogue";
import ProductCard from "@/components/ProductCard";
import { CATEGORY_LABEL } from "@/lib/format";

export const dynamic = "force-dynamic";

const TILES = [
  { cat: "SNEAKERS", href: "/sneakers" }, { cat: "SANDALS", href: "/sandals" }, { cat: "SLIDES", href: "/slides" },
  { cat: "FORMAL", href: "/formal" }, { cat: "CASUAL", href: "/casual" },
];

function Section({ eyebrow, title, blurb, href, cta, children }: { eyebrow: string; title: string; blurb?: string; href?: string; cta?: string; children: React.ReactNode }) {
  return (
    <section className="container-x py-20 lg:py-28">
      <div className="mb-12 flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="display mt-3 text-5xl sm:text-6xl">{title}</h2>
          {blurb && <p className="mt-4 max-w-xl text-mute">{blurb}</p>}
        </div>
        {href && <Link href={href} className="hidden shrink-0 text-[11px] uppercase tracking-[0.25em] underline-offset-8 hover:underline sm:block">{cta}</Link>}
      </div>
      {children}
    </section>
  );
}

export default async function Home() {
  const { featured, fresh, popular, categoryCounts } = await getHomeData();
  const count = (c: string) => categoryCounts.find((x) => x.category === c)?._count ?? 0;
  const grid = "grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6";

  return (
    <>
      <section className="border-b border-line">
        <div className="grid lg:grid-cols-[1fr_1.05fr]">
          <div className="container-x flex flex-col justify-center py-16 lg:py-28 lg:pr-12">
            <p className="eyebrow">Online footwear store · Nationwide delivery</p>
            <h1 className="display mt-8 text-[clamp(64px,11vw,150px)]">The art<br />of the <span className="text-sand">step</span></h1>
            <p className="mt-8 font-serif text-3xl italic text-mute">Every step, a statement.</p>
            <p className="mt-6 max-w-md leading-relaxed text-mute">Sneakers, sandals, slides and formal pairs — chosen for silhouette, material and finish. Honest prices, delivered to your door anywhere in Nigeria.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary">Shop the collection →</Link>
              <Link href="/new-arrivals" className="btn-ghost">New arrivals</Link>
            </div>
            <p className="mt-12 text-[11px] uppercase tracking-[0.25em] text-mute">Bank transfer &nbsp;■&nbsp; Verified by hand &nbsp;■&nbsp; Tracked delivery</p>
          </div>
          <div className="relative min-h-[420px] lg:min-h-[720px]">
            <img src="/hero.jpg" alt="A cream and charcoal sneaker resting on a block of black obsidian" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
          </div>
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="container-x grid gap-8 py-16 lg:grid-cols-[1fr_1.4fr] lg:py-20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-sand">Always open online</p>
            <h2 className="display mt-4 text-5xl sm:text-6xl">SOLEHAUS</h2>
          </div>
          <div className="space-y-4 text-white/70 leading-relaxed">
            <p className="font-serif text-2xl italic text-white">Shop your favourite footwear anytime, anywhere.</p>
            <p>Our online store is available 24 hours a day, 7 days a week. Browse, shop and place your orders whenever it is convenient for you.</p>
            <p>For customer enquiries and support, messages received are attended to as soon as possible.</p>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <p className="eyebrow">The house</p>
          <h2 className="mt-4 font-serif text-4xl italic leading-tight sm:text-5xl">A good pair of shoes is the quietest thing you will ever say about yourself.</h2>
        </div>
        <div>
          <p className="leading-relaxed text-mute">SOLEHAUS began with a simple idea: buying shoes online should feel personal, not anonymous. Every pair on these pages is chosen by hand — for the shape of the toe, the weight of the leather, the way a sole meets the ground.</p>
          <p className="mt-5 leading-relaxed text-mute">We keep the collection small and the prices honest. When you order, your pair is set aside for you, your transfer is checked personally, and your order is tracked from our shelf to your door.</p>
          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-line pt-8">
            {[["24/7", "Open online"], ["1:1", "Personally verified"], ["36+FCT", "Delivery coverage"]].map(([a, b]) => (
              <div key={b}><dt className="font-display text-4xl">{a}</dt><dd className="eyebrow mt-2 !tracking-[0.2em]">{b}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {featured.length > 0 && <Section eyebrow="Featured footwear" title="Chosen by the house" blurb="A short list of pairs we would wear ourselves — set aside because of how they are made, not how loudly they are branded." href="/shop" cta="All footwear"><div className={grid}>{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div></Section>}

      <div className="border-y border-line bg-white">
        <Section eyebrow="Popular collections" title="Find your shape" href="/shop" cta="View everything">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {TILES.map((t) => (
              <Link key={t.cat} href={t.href} className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden bg-ink p-5 text-white">
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <p className="relative font-display text-2xl uppercase">{CATEGORY_LABEL[t.cat]}</p>
                <p className="relative mt-1 text-[11px] uppercase tracking-[0.2em] text-white/60">{count(t.cat)} {count(t.cat) === 1 ? "pair" : "pairs"}</p>
              </Link>
            ))}
          </div>
        </Section>
      </div>

      {fresh.length > 0 && <Section eyebrow="New arrivals" title="Just landed" blurb="The latest pairs to enter the store, in the sizes we have on hand today." href="/new-arrivals" cta="See new arrivals"><div className={grid}>{fresh.map((p) => <ProductCard key={p.id} p={p} />)}</div></Section>}
      {popular.length > 0 && <Section eyebrow="Popular right now" title="Most wanted"><div className={grid}>{popular.map((p) => <ProductCard key={p.id} p={p} />)}</div></Section>}

      <section className="container-x pb-24">
        <div className="mb-10"><p className="eyebrow">Client care</p><h2 className="display mt-3 text-5xl sm:text-6xl">We answer personally</h2><p className="mt-4 text-mute">No call centres, no bots. Every message reaches the same person who packs your parcel.</p></div>
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/track" className="border border-line bg-white p-8 transition hover:border-ink"><h3 className="font-display text-2xl uppercase">Track your order</h3><p className="mt-3 text-mute">Enter your order reference and phone number to follow your pair from payment to delivery.</p></Link>
          <Link href="/about" className="border border-line bg-white p-8 transition hover:border-ink"><h3 className="font-display text-2xl uppercase">Delivery quoted honestly</h3><p className="mt-3 text-mute">Fees are calculated from your state, city and area before you submit — no surprises at the door.</p></Link>
          <Link href="/contact" className="bg-ink p-8 text-white"><h3 className="font-display text-2xl uppercase">Talk to us</h3><p className="mt-3 text-white/65">Sizing questions, delivery to a new area, or a receipt to re-send — send a message and we will reply as soon as possible.</p></Link>
        </div>
      </section>
    </>
  );
}
