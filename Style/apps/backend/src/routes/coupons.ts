import { Router } from "express";

export const couponsRouter = Router();

// Mock coupon data
const coupons: any[] = [
  {
    id: "WELCOME10",
    code: "WELCOME10",
    type: "percentage",
    value: 10,
    minPurchase: 1000,
    maxDiscount: 500,
    validFrom: "2026-01-01",
    validUntil: "2026-12-31",
    usageLimit: 1,
    active: true,
    description: "10% off for new users"
  },
  {
    id: "FESTIVE20",
    code: "FESTIVE20",
    type: "percentage",
    value: 20,
    minPurchase: 2000,
    maxDiscount: 1000,
    validFrom: "2026-05-01",
    validUntil: "2026-05-31",
    usageLimit: 5,
    active: true,
    description: "20% off festive sale"
  }
];

// Get all active coupons
couponsRouter.get("/", (_request, response) => {
  const activeCoupons = coupons.filter(c => c.active);
  response.json(activeCoupons);
});

// Validate coupon code
couponsRouter.post("/validate", (request, response) => {
  const { code, cartTotal, userId } = request.body;
  
  const coupon = coupons.find(c => c.code === code && c.active);
  
  if (!coupon) {
    return response.status(404).json({ 
      valid: false, 
      message: "Invalid coupon code" 
    });
  }
  
  // Check validity period
  const now = new Date();
  const validFrom = new Date(coupon.validFrom);
  const validUntil = new Date(coupon.validUntil);
  
  if (now < validFrom || now > validUntil) {
    return response.status(400).json({ 
      valid: false, 
      message: "Coupon has expired" 
    });
  }
  
  // Check minimum purchase
  if (cartTotal < coupon.minPurchase) {
    return response.status(400).json({ 
      valid: false, 
      message: `Minimum purchase of ₹${coupon.minPurchase} required` 
    });
  }
  
  // Calculate discount
  let discount = 0;
  if (coupon.type === "percentage") {
    discount = (cartTotal * coupon.value) / 100;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else if (coupon.type === "fixed") {
    discount = coupon.value;
  }
  
  response.json({
    valid: true,
    discount,
    finalAmount: cartTotal - discount,
    message: `Coupon applied! You saved ₹${discount}`
  });
});

// Apply coupon to order
couponsRouter.post("/apply", (request, response) => {
  const { code, orderId, userId } = request.body;
  
  const coupon = coupons.find(c => c.code === code);
  
  if (!coupon) {
    return response.status(404).json({ message: "Coupon not found" });
  }
  
  // Record usage
  const usage = {
    id: `usage_${Date.now()}`,
    couponId: coupon.id,
    userId,
    orderId,
    appliedAt: new Date().toISOString()
  };
  
  response.json({ 
    success: true, 
    message: "Coupon applied successfully",
    usage 
  });
});
