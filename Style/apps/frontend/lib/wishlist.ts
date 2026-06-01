"use client";

const WISHLIST_KEY = "celebstyle-wishlist";

export type WishlistItem = {
  outfitId: string;
  outfitName: string;
  celebrityName: string;
  price: number;
  imageUrl: string;
  category: string;
  occasion: string;
  addedAt: string;
};

export function getWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(WISHLIST_KEY) || "[]") as WishlistItem[];
  } catch {
    return [];
  }
}

export function addToWishlist(item: Omit<WishlistItem, "addedAt">) {
  const list = getWishlist();
  if (list.find((w) => w.outfitId === item.outfitId)) return false;
  list.push({ ...item, addedAt: new Date().toISOString() });
  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("wishlist-change"));
  return true;
}

export function removeFromWishlist(outfitId: string) {
  const list = getWishlist().filter((w) => w.outfitId !== outfitId);
  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("wishlist-change"));
}

export function isInWishlist(outfitId: string): boolean {
  return getWishlist().some((w) => w.outfitId === outfitId);
}
