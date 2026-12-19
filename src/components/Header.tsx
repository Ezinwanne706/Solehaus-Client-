//

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "./CartProvider";

export const NAV = [
  { href: "/shop", label: "Shop All" },
  { href: "/sneakers", label: "Sneakers" },
  { href: "/sandals", label: "Sandals" },
  { href: "/slides", label: "Slides" },
  { href: "/formal", label: "Formal" },
  { href: "/casual", label: "Casual" },
  { href: "/new-arrivals", label: "New Arrivals" },
];

export function Wordmark({
  className = "text-2xl sm:text-3xl",
}: {
  className?: string;
}) {
  return (
    <span
      className={`font-display tracking-tight whitespace-nowrap ${className}`}
    >
      SOLE<span className="text-sand">HAUS</span>
    </span>
  );
}

export default function Header() {
  const { count } = useCart();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    if (q.trim()) {
      router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
    }

    setSearching(false);
    setOpen(false);
  };

  const toggleSearch = () => {
    setSearching((value) => !value);
    setOpen(false);
  };

  const toggleMenu = () => {
    setOpen((value) => !value);
    setSearching(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bone/95 backdrop-blur">
      {/* Announcement */}
      <div className="bg-ink px-3 py-2 text-center text-[9px] uppercase tracking-[0.12em] text-white/80 sm:px-4 sm:text-[10px] sm:tracking-[0.3em]">
        Always open online · Order 24/7 · Delivered nationwide
      </div>

      {/* Main navigation */}
      <div className="container-x flex h-16 items-center justify-between gap-3 sm:h-20 sm:gap-6">
        <Link
          href="/"
          aria-label="SOLEHAUS home"
          onClick={() => setOpen(false)}
          className="shrink-0"
        >
          <Wordmark />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="text-[11px] uppercase tracking-[0.25em] text-mute transition-colors hover:text-ink"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <button
            type="button"
            aria-label="Search"
            aria-expanded={searching}
            onClick={toggleSearch}
            className="grid h-10 w-10 place-items-center"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>

          <Link
            href="/track"
            className="hidden text-[11px] uppercase tracking-[0.25em] text-mute hover:text-ink sm:block"
          >
            Track Order
          </Link>

          <Link
            href="/cart"
            aria-label={`Cart, ${count} items`}
            className="relative grid h-10 w-10 place-items-center"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M5 8h14l-1 12H6L5 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>

            {count > 0 && (
              <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] text-white">
                {count}
              </span>
            )}
          </Link>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={toggleMenu}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 8h16M4 16h16"} />
            </svg>
          </button>
        </div>
      </div>

      {/* Search */}
      {searching && (
        <form
          onSubmit={submit}
          className="container-x border-t border-line py-3"
        >
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search footwear"
            className="field"
            aria-label="Search footwear"
          />
        </form>
      )}

      {/* Mobile navigation */}
      {open && (
        <nav
          className="border-t border-line bg-bone lg:hidden"
          aria-label="Mobile"
        >
          <div className="container-x flex flex-col py-2">
            {[
              ...NAV,
              { href: "/track", label: "Track My Order" },
              { href: "/about", label: "About Us" },
              { href: "/contact", label: "Contact Us" },
            ].map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="border-b border-line py-4 text-xs uppercase tracking-[0.2em] last:border-b-0"
              >
                {n.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
