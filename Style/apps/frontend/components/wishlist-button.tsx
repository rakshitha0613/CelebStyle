"use client";

import { useEffect, useState } from "react";
import { addToWishlist, removeFromWishlist, isInWishlist } from "@/lib/wishlist";
import type { Outfit } from "@/lib/api";

export function WishlistButton({ outfit }: { outfit: Outfit }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isInWishlist(outfit.id));
    const sync = () => setSaved(isInWishlist(outfit.id));
    window.addEventListener("wishlist-change", sync);
    return () => window.removeEventListener("wishlist-change", sync);
  }, [outfit.id]);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (saved) {
      removeFromWishlist(outfit.id);
    } else {
      addToWishlist({
        outfitId: outfit.id,
        outfitName: outfit.movieName,
        celebrityName: outfit.celebrityName,
        price: outfit.price,
        imageUrl: outfit.imageUrl,
        category: outfit.category,
        occasion: outfit.occasion,
      });
    }
    setSaved(!saved);
  };

  return (
    <button
      onClick={toggle}
      title={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${saved ? "border-red-300 bg-red-50 text-red-500" : "border-black/10 bg-white text-text/40 hover:border-red-300 hover:text-red-400"}`}
    >
      {saved ? "♥" : "♡"}
    </button>
  );
}
