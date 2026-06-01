const BASE = process.env.API_BASE_URL || "http://localhost:4000";

let failures = 0;

async function test(label, path, options = {}, expectedStatus = 200) {
  try {
    const response = await fetch(`${BASE}${path}`, options);
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    const ok = response.status === expectedStatus;
    const summary = Array.isArray(data.data)
      ? `${data.data.length} items`
      : JSON.stringify(data).slice(0, 100);

    console.log(`${ok ? "PASS" : "FAIL"} [${response.status}] ${label}: ${summary}`);

    if (!ok) failures += 1;
    return { response, data };
  } catch (error) {
    failures += 1;
    console.log(`FAIL ${label}: ${error instanceof Error ? error.message : String(error)}`);
    return { response: null, data: null };
  }
}

const json = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

await test("Health", "/api/health");
await test("Root", "/");
await test("Celebrities", "/api/celebrities");
await test("Outfits", "/api/outfits");
await test("Manufacturers", "/api/manufacturers");
await test("Storefronts", "/api/storefronts");
await test("Community posts", "/api/community");
await test("Returns", "/api/returns");
await test("Commission metrics", "/api/storefronts/metrics/commission");
await test("Trust", "/api/trust");
await test("Wishlist summary", "/api/wishlist");
await test("Notifications summary", "/api/notifications");
await test("Notification unread count", "/api/notifications/demo-user/unread-count");
await test("Reviews summary", "/api/reviews");
await test("Review average", "/api/reviews/outfit/look-deepika-padukone-wedding/average");
await test("Coupons", "/api/coupons");
await test("Loyalty summary", "/api/loyalty");
await test("Analytics dashboard", "/api/analytics/dashboard");

const email = `demo-${Date.now()}@celebstyle.test`;
const password = "DemoPass123";

const register = await test("Auth register", "/api/auth/register", json({
  name: "Demo User",
  email,
  password,
}), 201);

await test("Auth login", "/api/auth/login", json({ email, password }));

const userId = register.data?.data?.id || "demo-user";
await test("Auth profile", `/api/auth/profile/${userId}`);

await test("Wishlist add", `/api/wishlist/${userId}/add`, json({ outfitId: "look-deepika-padukone-wedding" }));
await test("Wishlist check", `/api/wishlist/${userId}/check/look-deepika-padukone-wedding`);

const review = await test("Review create", "/api/reviews", json({
  outfitId: "look-deepika-padukone-wedding",
  userId,
  rating: 5,
  comment: "Smoke test review",
}), 201);
await test("Review helpful", `/api/reviews/${review.data?.id}/helpful`, { method: "POST" });
await test("Review average after create", "/api/reviews/outfit/look-deepika-padukone-wedding/average");

const notification = await test("Notification create", "/api/notifications", json({
  userId,
  type: "system",
  title: "Smoke test",
  message: "Backend notification route works",
}), 201);
await test("Notification user list", `/api/notifications/${userId}`);
await test("Notification unread count after create", `/api/notifications/${userId}/unread-count`);
await test("Notification mark read", `/api/notifications/${notification.data?.id}/read`, { method: "PUT" });

await test("Coupon validate", "/api/coupons/validate", json({
  code: "WELCOME10",
  cartTotal: 5000,
  userId,
}));

await test("Loyalty add points", "/api/loyalty/add-points", json({
  userId,
  points: 250,
  reason: "Smoke test",
}));
await test("Loyalty user", `/api/loyalty/user/${userId}`);

const order = await test("Order create", "/api/orders", json({
  customerName: "Demo User",
  customerEmail: email,
  address: "123 Demo Street",
  items: [{ outfitId: "look-deepika-padukone-wedding", size: "M" }],
}), 201);
const orderId = order.data?.data?.id;
await test("Order get", `/api/orders/${orderId}`);
await test("Order pay", `/api/orders/${orderId}/pay`, { method: "POST" });
await test("Order mark delivered", `/api/orders/${orderId}/status`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status: "delivered" }),
});
const returnRequest = await test("Return create", "/api/returns", json({
  orderId,
  reason: "size_issue",
  description: "Smoke test return",
}), 201);
await test("Return approve", `/api/returns/${returnRequest.data?.data?.id}/status`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status: "approved" }),
});

await test("Virtual try-on process", "/api/virtual-tryon/process", json({
  userImage: "data:image/png;base64,iVBORw0KGgo=",
  outfitId: "look-deepika-padukone-wedding",
  userId,
}));
await test("Virtual try-on history", `/api/virtual-tryon/history/${userId}`);

await test("404 JSON", "/api/not-a-real-route", {}, 404);

if (failures > 0) {
  console.error(`\n${failures} API smoke test(s) failed.`);
  process.exit(1);
}

console.log("\nAll API smoke tests passed.");
