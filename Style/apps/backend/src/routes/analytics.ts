import { Router } from "express";

export const analyticsRouter = Router();

// Mock analytics data
const analytics = {
  pageViews: new Map<string, number>(),
  outfitViews: new Map<string, number>(),
  celebrityViews: new Map<string, number>(),
  searchQueries: [] as { query: string; timestamp: string; results: number }[],
  userActivity: [] as { userId: string; action: string; timestamp: string }[],
};

// Health/list endpoint for production checks
analyticsRouter.get("/", (_request, response) => {
  response.json({
    totalPageViews: Array.from(analytics.pageViews.values()).reduce((sum, count) => sum + count, 0),
    totalOutfitViews: Array.from(analytics.outfitViews.values()).reduce((sum, count) => sum + count, 0),
    totalCelebrityViews: Array.from(analytics.celebrityViews.values()).reduce((sum, count) => sum + count, 0),
    totalSearches: analytics.searchQueries.length,
    userActivityEvents: analytics.userActivity.length,
  });
});

// Track page view
analyticsRouter.post("/track/pageview", (request, response) => {
  const { page, userId } = request.body;
  
  const count = analytics.pageViews.get(page) || 0;
  analytics.pageViews.set(page, count + 1);
  
  if (userId) {
    analytics.userActivity.push({
      userId,
      action: `viewed_page:${page}`,
      timestamp: new Date().toISOString(),
    });
  }
  
  response.json({ success: true });
});

// Track outfit view
analyticsRouter.post("/track/outfit/:outfitId", (request, response) => {
  const { outfitId } = request.params;
  const { userId } = request.body;
  
  const count = analytics.outfitViews.get(outfitId) || 0;
  analytics.outfitViews.set(outfitId, count + 1);
  
  if (userId) {
    analytics.userActivity.push({
      userId,
      action: `viewed_outfit:${outfitId}`,
      timestamp: new Date().toISOString(),
    });
  }
  
  response.json({ success: true, views: count + 1 });
});

// Track celebrity view
analyticsRouter.post("/track/celebrity/:celebrityId", (request, response) => {
  const { celebrityId } = request.params;
  const { userId } = request.body;
  
  const count = analytics.celebrityViews.get(celebrityId) || 0;
  analytics.celebrityViews.set(celebrityId, count + 1);
  
  if (userId) {
    analytics.userActivity.push({
      userId,
      action: `viewed_celebrity:${celebrityId}`,
      timestamp: new Date().toISOString(),
    });
  }
  
  response.json({ success: true, views: count + 1 });
});

// Track search query
analyticsRouter.post("/track/search", (request, response) => {
  const { query, results, userId } = request.body;
  
  analytics.searchQueries.push({
    query,
    results,
    timestamp: new Date().toISOString(),
  });
  
  if (userId) {
    analytics.userActivity.push({
      userId,
      action: `searched:${query}`,
      timestamp: new Date().toISOString(),
    });
  }
  
  response.json({ success: true });
});

// Get trending outfits
analyticsRouter.get("/trending/outfits", (request, response) => {
  const { limit = 10 } = request.query;
  
  const trending = Array.from(analytics.outfitViews.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, Number(limit))
    .map(([outfitId, views]) => ({ outfitId, views }));
  
  response.json(trending);
});

// Get trending celebrities
analyticsRouter.get("/trending/celebrities", (request, response) => {
  const { limit = 10 } = request.query;
  
  const trending = Array.from(analytics.celebrityViews.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, Number(limit))
    .map(([celebrityId, views]) => ({ celebrityId, views }));
  
  response.json(trending);
});

// Get popular searches
analyticsRouter.get("/popular-searches", (request, response) => {
  const { limit = 10 } = request.query;
  
  const searchCounts = new Map<string, number>();
  analytics.searchQueries.forEach(({ query }) => {
    const count = searchCounts.get(query) || 0;
    searchCounts.set(query, count + 1);
  });
  
  const popular = Array.from(searchCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, Number(limit))
    .map(([query, count]) => ({ query, count }));
  
  response.json(popular);
});

// Get user activity
analyticsRouter.get("/user/:userId/activity", (request, response) => {
  const { userId } = request.params;
  const { limit = 50 } = request.query;
  
  const userActions = analytics.userActivity
    .filter(a => a.userId === userId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, Number(limit));
  
  response.json(userActions);
});

// Get dashboard stats (admin)
analyticsRouter.get("/dashboard", (request, response) => {
  const totalPageViews = Array.from(analytics.pageViews.values())
    .reduce((sum, count) => sum + count, 0);
  
  const totalOutfitViews = Array.from(analytics.outfitViews.values())
    .reduce((sum, count) => sum + count, 0);
  
  const totalCelebrityViews = Array.from(analytics.celebrityViews.values())
    .reduce((sum, count) => sum + count, 0);
  
  response.json({
    totalPageViews,
    totalOutfitViews,
    totalCelebrityViews,
    totalSearches: analytics.searchQueries.length,
    uniqueUsers: new Set(analytics.userActivity.map(a => a.userId)).size,
  });
});
