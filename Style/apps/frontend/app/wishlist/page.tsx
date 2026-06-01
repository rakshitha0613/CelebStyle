"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { getWishlist, removeFromWishlist, type WishlistItem } from "@/lib/wishlist";

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    setItems(getWishlist());
    const sync = () => setItems(getWishlist());
    window.addEventListener("wishlist-change", sync);
    return () => window.removeEventListener("wishlist-change", sync);
  }, []);

  return (
    <main>
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.36em] text-accent">Saved Looks</p>
        <h1 className="mt-3 font-serif text-5xl text-primary">Your Wishlist</h1>
        <p className="mt-4 text-text/70">{items.length} saved {items.length === 1 ? "look" : "looks"}</p>

        {items.length === 0 ? (
          <div className="mt-10 rounded-[24px] border border-black/6 bg-white p-12 text-center shadow-sm">
            <p className="font-serif text-2xl text-primary">No saved looks yet</p>
            <p className="mt-2 text-sm text-text/60">Browse outfits and tap the heart icon to save looks you love.</p>
            <Link href="/search" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-background transition hover:opacity-90">
              Browse Looks
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <div key={item.outfitId} className="rounded-[28px] border border-black/6 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-luxe">
                <div className="aspect-[4/3] overflow-hidden rounded-t-[28px] bg-primary">
                  {item.imageUrl && <img src={item.imageUrl} alt={item.outfitName} className="h-full w-full object-cover" />}
                </div>
                <div className="p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-accent">{item.occasion}</p>
                  <h2 className="mt-2 font-serif text-2xl text-primary">{item.outfitName}</h2>
                  <p className="text-sm text-text/60">{item.celebrityName} · {item.category}</p>
                  <p className="mt-2 font-medium text-primary">₹{item.price.toLocaleString("en-IN")}</p>
                  <div className="mt-4 flex gap-3">
                    <Link href={`/outfits/${item.outfitId}`} className="flex-1 rounded-full bg-primary py-2.5 text-center text-sm font-medium text-background transition hover:opacity-90">
                      View & Buy
                    </Link>
                    <button onClick={() => removeFromWishlist(item.outfitId)} className="rounded-full border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
