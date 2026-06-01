import { Router } from "express";

export const reviewsRouter = Router();

// Mock data for reviews
const reviews: any[] = [];

// Health/list endpoint for production checks
reviewsRouter.get("/", (_request, response) => {
  response.json({ data: reviews, count: reviews.length });
});

// Get average rating for an outfit
reviewsRouter.get("/outfit/:outfitId/average", (request, response) => {
  const { outfitId } = request.params;
  const outfitReviews = reviews.filter(r => r.outfitId === outfitId);

  if (outfitReviews.length === 0) {
    return response.json({ average: 0, count: 0 });
  }

  const sum = outfitReviews.reduce((acc, r) => acc + r.rating, 0);
  const average = sum / outfitReviews.length;

  response.json({
    average: Math.round(average * 10) / 10,
    count: outfitReviews.length,
    distribution: {
      5: outfitReviews.filter(r => r.rating === 5).length,
      4: outfitReviews.filter(r => r.rating === 4).length,
      3: outfitReviews.filter(r => r.rating === 3).length,
      2: outfitReviews.filter(r => r.rating === 2).length,
      1: outfitReviews.filter(r => r.rating === 1).length,
    }
  });
});

// Get all reviews for an outfit
reviewsRouter.get("/outfit/:outfitId", (request, response) => {
  const { outfitId } = request.params;
  const outfitReviews = reviews.filter(r => r.outfitId === outfitId);
  response.json(outfitReviews);
});

// Get all reviews by a user
reviewsRouter.get("/user/:userId", (request, response) => {
  const { userId } = request.params;
  const userReviews = reviews.filter(r => r.userId === userId);
  response.json(userReviews);
});

// Create a new review
reviewsRouter.post("/", (request, response) => {
  const { outfitId, userId, rating, comment, images } = request.body;
  
  if (!outfitId || !userId || !rating) {
    return response.status(400).json({ message: "Missing required fields" });
  }

  if (rating < 1 || rating > 5) {
    return response.status(400).json({ message: "Rating must be between 1 and 5" });
  }

  const review = {
    id: `review_${Date.now()}`,
    outfitId,
    userId,
    rating,
    comment: comment || "",
    images: images || [],
    helpful: 0,
    verified: false,
    createdAt: new Date().toISOString(),
  };

  reviews.push(review);
  response.status(201).json(review);
});

// Update a review
reviewsRouter.put("/:id", (request, response) => {
  const { id } = request.params;
  const { rating, comment, images } = request.body;
  
  const reviewIndex = reviews.findIndex(r => r.id === id);
  
  if (reviewIndex === -1) {
    return response.status(404).json({ message: "Review not found" });
  }

  if (rating) reviews[reviewIndex].rating = rating;
  if (comment) reviews[reviewIndex].comment = comment;
  if (images) reviews[reviewIndex].images = images;
  reviews[reviewIndex].updatedAt = new Date().toISOString();

  response.json(reviews[reviewIndex]);
});

// Delete a review
reviewsRouter.delete("/:id", (request, response) => {
  const { id } = request.params;
  const reviewIndex = reviews.findIndex(r => r.id === id);
  
  if (reviewIndex === -1) {
    return response.status(404).json({ message: "Review not found" });
  }

  reviews.splice(reviewIndex, 1);
  response.json({ message: "Review deleted successfully" });
});

// Mark review as helpful
reviewsRouter.post("/:id/helpful", (request, response) => {
  const { id } = request.params;
  const review = reviews.find(r => r.id === id);
  
  if (!review) {
    return response.status(404).json({ message: "Review not found" });
  }

  review.helpful += 1;
  response.json(review);
});
