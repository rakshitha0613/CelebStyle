import cors from "cors";
import express from "express";
import { celebritiesRouter } from "./routes/celebrities.js";
import { ordersRouter } from "./routes/orders.js";
import { outfitsRouter } from "./routes/outfits.js";
import { healthRouter } from "./routes/health.js";
import { manufacturersRouter } from "./routes/manufacturers.js";
import { storefrontsRouter } from "./routes/storefronts.js";
import { authRouter } from "./routes/auth.js";
import { returnsRouter } from "./routes/returns.js";
import { communityRouter } from "./routes/community.js";
import { reviewsRouter } from "./routes/reviews.js";
import { wishlistRouter } from "./routes/wishlist.js";
import { notificationsRouter } from "./routes/notifications.js";
import { analyticsRouter } from "./routes/analytics.js";
import { virtualTryonRouter } from "./routes/virtual-tryon.js";
import { couponsRouter } from "./routes/coupons.js";
import { loyaltyRouter } from "./routes/loyalty.js";
import { trustRouter } from "./routes/trust.js";

const allowedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function securityHeaders(_request: express.Request, response: express.Response, next: express.NextFunction) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(self), microphone=(), geolocation=()");
  response.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  next();
}

function rateLimit(options: { windowMs: number; max: number }) {
  return (request: express.Request, response: express.Response, next: express.NextFunction) => {
    const key = `${request.ip}:${request.method}:${request.path}`;
    const now = Date.now();
    const current = rateLimitStore.get(key);
    if (!current || current.resetAt <= now) {
      rateLimitStore.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    if (current.count >= options.max) {
      response.status(429).json({ message: "Too many requests. Please try again shortly." });
      return;
    }
    current.count += 1;
    next();
  };
}

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("CORS origin not allowed"));
    },
  }));
  app.use(express.json({ limit: "5mb" }));

  app.get("/", (_request, response) => {
    response.json({ status: "ok", service: "celebstyle-backend", docs: "/api/health" });
  });

  app.get("/health", (_request, response) => {
    response.json({ status: "ok", service: "celebstyle-backend" });
  });

  app.use("/api/health", healthRouter);
  app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 30 }), authRouter);
  app.use("/api/celebrities", celebritiesRouter);
  app.use("/api/outfits", outfitsRouter);
  app.use("/api/manufacturers", manufacturersRouter);
  app.use("/api/orders", ordersRouter);
  app.use("/api/storefronts", storefrontsRouter);
  app.use("/api/returns", returnsRouter);
  app.use("/api/community", communityRouter);
  app.use("/api/reviews", reviewsRouter);
  app.use("/api/wishlist", wishlistRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/analytics", analyticsRouter);
  app.use("/api/virtual-tryon", virtualTryonRouter);
  app.use("/api/coupons", couponsRouter);
  app.use("/api/loyalty", loyaltyRouter);
  app.use("/api/trust", trustRouter);

  app.use((_request, response) => {
    response.status(404).json({ message: "Route not found" });
  });

  app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
    if (
      typeof error === "object" &&
      error !== null &&
      "type" in error &&
      (error as { type?: string }).type === "entity.too.large"
    ) {
      response.status(413).json({ message: "Image is too large. Please upload a compressed full-body photo under 3 MB." });
      return;
    }
    if (error instanceof Error && error.message === "CORS origin not allowed") {
      response.status(403).json({ message: "CORS origin not allowed" });
      return;
    }
    console.error(error);
    response.status(500).json({ message: "Unexpected server error" });
  });

  return app;
}
