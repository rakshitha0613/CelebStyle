import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimitLib from "express-rate-limit";
import cookieParser from "cookie-parser";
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
// Use Helmet for standard security headers and HSTS/CSP
const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "https:"]
    }
  },
  hsts: { maxAge: 63072000, includeSubDomains: true, preload: true }
};

// Global rate limiter (sensible defaults for demo)
const globalLimiter = rateLimitLib({ windowMs: 60 * 1000, max: 300 });

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet(helmetOptions));
  app.use(globalLimiter);
  app.use(cookieParser());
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
  // auth endpoints get a stricter limiter to reduce brute-force attempts
  const authLimiter = rateLimitLib({ windowMs: 15 * 60 * 1000, max: 30 });
  app.use("/api/auth", authLimiter, authRouter);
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
