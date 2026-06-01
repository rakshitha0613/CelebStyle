import { Router } from "express";

export const loyaltyRouter = Router();

// Mock loyalty data
const loyaltyAccounts: any[] = [];

// Health/list endpoint for production checks
loyaltyRouter.get("/", (_request, response) => {
  response.json({
    accounts: loyaltyAccounts.length,
    tiers: ["Silver", "Gold", "Platinum"],
  });
});

// Get user loyalty points
loyaltyRouter.get("/user/:userId", (request, response) => {
  const { userId } = request.params;
  
  let account = loyaltyAccounts.find(a => a.userId === userId);
  
  if (!account) {
    // Create new account
    account = {
      userId,
      points: 0,
      tier: "Silver",
      totalSpent: 0,
      joinedAt: new Date().toISOString()
    };
    loyaltyAccounts.push(account);
  }
  
  response.json(account);
});

// Add points
loyaltyRouter.post("/add-points", (request, response) => {
  const { userId, points, reason } = request.body;
  
  let account = loyaltyAccounts.find(a => a.userId === userId);
  
  if (!account) {
    account = {
      userId,
      points: 0,
      tier: "Silver",
      totalSpent: 0,
      joinedAt: new Date().toISOString()
    };
    loyaltyAccounts.push(account);
  }
  
  account.points += points;
  
  // Update tier based on total spent
  if (account.totalSpent >= 50000) {
    account.tier = "Platinum";
  } else if (account.totalSpent >= 20000) {
    account.tier = "Gold";
  }
  
  const transaction = {
    id: `txn_${Date.now()}`,
    userId,
    points,
    type: "credit",
    reason,
    timestamp: new Date().toISOString()
  };
  
  response.json({ 
    success: true, 
    account, 
    transaction 
  });
});

// Redeem points
loyaltyRouter.post("/redeem", (request, response) => {
  const { userId, points } = request.body;
  
  const account = loyaltyAccounts.find(a => a.userId === userId);
  
  if (!account) {
    return response.status(404).json({ message: "Account not found" });
  }
  
  if (account.points < points) {
    return response.status(400).json({ message: "Insufficient points" });
  }
  
  account.points -= points;
  
  // Convert points to discount (1 point = ₹1)
  const discount = points;
  
  response.json({ 
    success: true, 
    discount,
    remainingPoints: account.points 
  });
});

// Get tier benefits
loyaltyRouter.get("/benefits/:tier", (request, response) => {
  const { tier } = request.params;
  
  const benefits = {
    Silver: {
      pointsMultiplier: 1,
      freeShipping: false,
      earlyAccess: false,
      birthdayBonus: 100
    },
    Gold: {
      pointsMultiplier: 1.5,
      freeShipping: true,
      earlyAccess: true,
      birthdayBonus: 250
    },
    Platinum: {
      pointsMultiplier: 2,
      freeShipping: true,
      earlyAccess: true,
      birthdayBonus: 500,
      dedicatedSupport: true
    }
  };
  
  response.json(benefits[tier as keyof typeof benefits] || benefits.Silver);
});
