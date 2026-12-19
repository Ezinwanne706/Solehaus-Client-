import Link from "next/link";
import { Wordmark } from "./Header";
import { config } from "@/lib/config";

export default function Footer() {
  const phone = config.supportPhone;
  const wa = config.supportWhatsapp;
  const col = "mb-5 text-[11px] uppercase tracking-[0.3em] text-white/40";
  const link = "block py-1.5 text-sm text-white/80 transition hover:text-white";
  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-12 py-20 md:grid-cols-4">
        <div className="md:col-span-1">
          <Wordmark className="text-4xl" />
          <p className="mt-3 font-serif text-xl italic text-white/70">Every step, a statement.</p>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-white/55">An online-only house of footwear. Always open online, 24 hours a day, 7 days a week. Every payment is confirmed personally before dispatch.</p>
        </div>
        <div>
          <p className={col}>Shop</p>
          {[["Sneakers", "/sneakers"], ["Sandals", "/sandals"], ["Slides", "/slides"], ["Formal Shoes", "/formal"], ["Casual Footwear", "/casual"], ["New Arrivals", "/new-arrivals"], ["Shop all footwear", "/shop"]].map(([l, h]) => <Link key={h} href={h} className={link}>{l}</Link>)}
        </div>
        <div>
          <p className={col}>Client care</p>
          {[["Track my order", "/track"], ["About the house", "/about"], ["Contact us", "/contact"]].map(([l, h]) => <Link key={h} href={h} className={link}>{l}</Link>)}
        </div>
        <div>
          <p className={col}>Reach us</p>
          {phone && <a href={`tel:${phone}`} className={link}>{phone}</a>}
          {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className={link}>WhatsApp ↗</a>}
          <p className="mt-4 text-sm leading-relaxed text-white/50">Messages are attended to as soon as possible. Ordering is never paused.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-[11px] uppercase tracking-[0.25em] text-white/35">© {new Date().getFullYear()} SOLEHAUS. All rights reserved.</div>
    </footer>
  );
}
