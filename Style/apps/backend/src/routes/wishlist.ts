import { Router } from "express";

export const wishlistRouter = Router();

// Mock wishlist storage
const wishlists: Map<string, Set<string>> = new Map();

// Health/list endpoint for production checks
wishlistRouter.get("/", (_request, response) => {
  response.json({
    users: wishlists.size,
    totalItems: Array.from(wishlists.values()).reduce((sum, items) => sum + items.size, 0),
  });
});

// Get user's wishlist
wishlistRouter.get("/:userId", (request, response) => {
  const { userId } = request.params;
  const userWishlist = wishlists.get(userId) || new Set();
  response.json({ 
    userId, 
    items: Array.from(userWishlist),
    count: userWishlist.size 
  });
});

// Add item to wishlist
wishlistRouter.post("/:userId/add", (request, response) => {
  const { userId } = request.params;
  const { outfitId } = request.body;

  if (!outfitId) {
    return response.status(400).json({ message: "outfitId is required" });
  }

  if (!wishlists.has(userId)) {
    wishlists.set(userId, new Set());
  }

  const userWishlist = wishlists.get(userId)!;
  userWishlist.add(outfitId);

  response.json({ 
    message: "Item added to wishlist",
    items: Array.from(userWishlist),
    count: userWishlist.size 
  });
});

// Remove item from wishlist
wishlistRouter.delete("/:userId/remove/:outfitId", (request, response) => {
  const { userId, outfitId } = request.params;

  if (!wishlists.has(userId)) {
    return response.status(404).json({ message: "Wishlist not found" });
  }

  const userWishlist = wishlists.get(userId)!;
  const removed = userWishlist.delete(outfitId);

  if (!removed) {
    return response.status(404).json({ message: "Item not in wishlist" });
  }

  response.json({ 
    message: "Item removed from wishlist",
    items: Array.from(userWishlist),
    count: userWishlist.size 
  });
});

// Clear entire wishlist
wishlistRouter.delete("/:userId/clear", (request, response) => {
  const { userId } = request.params;
  wishlists.delete(userId);
  response.json({ message: "Wishlist cleared successfully" });
});

// Check if item is in wishlist
wishlistRouter.get("/:userId/check/:outfitId", (request, response) => {
  const { userId, outfitId } = request.params;
  const userWishlist = wishlists.get(userId);
  const inWishlist = userWishlist ? userWishlist.has(outfitId) : false;
  response.json({ inWishlist });
});
