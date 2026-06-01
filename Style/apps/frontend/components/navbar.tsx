"use client";

import Link from "next/link";
import { useState } from "react";
import { CartBadge } from "@/components/cart-badge";

const NAV_LINKS = [
  { href: "/celebrities", label: "Celebrities" },
  { href: "/search", label: "Search" },
  { href: "/movies", label: "Movies" },
  { href: "/trending", label: "Trending" },
  { href: "/storefronts", label: "Storefronts" },
  { href: "/community", label: "Community" },
  { href: "/trust", label: "Trust" },
];

const MORE_LINKS = [
  { href: "/try-on", label: "Virtual Try-On" },
  { href: "/size-estimator", label: "Size Estimator" },
  { href: "/bulk-orders", label: "Bulk Orders" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/returns", label: "Returns" },
  { href: "/orders", label: "Orders" },
  { href: "/profile", label: "My Account" },
  { href: "/admin", label: "Admin CMS" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group">
          <div className="font-serif text-[1.65rem] leading-none tracking-[0.16em] text-primary uppercase">
            CelebStyle
          </div>
          <div className="mt-1 text-[10px] uppercase tracking-[0.3em] text-text/55 transition group-hover:text-accent">
            Global Replica Atelier
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-text lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-accent">
              {link.label}
            </Link>
          ))}
          {/* More dropdown */}
          <div className="relative">
            <button
              onClick={() => setMoreOpen(!moreOpen)}
              className="flex items-center gap-1 transition hover:text-accent"
            >
              More
              <svg className={`h-3 w-3 transition-transform ${moreOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-black/6 bg-white py-2 shadow-luxe">
                {MORE_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMoreOpen(false)}
                    className="block px-4 py-2.5 text-sm text-text/70 transition hover:bg-secondary hover:text-primary"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <CartBadge />
          <Link
            href="/search"
            className="hidden rounded-full border border-gold/40 bg-primary px-5 py-2 text-sm font-medium text-background shadow-soft transition hover:-translate-y-0.5 sm:block"
          >
            Start Exploring
          </Link>
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 bg-white/70 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-black/5 bg-background lg:hidden">
          <nav className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white/80 p-2 shadow-soft">
              {[...NAV_LINKS, ...MORE_LINKS].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-text/70 transition hover:bg-secondary hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
