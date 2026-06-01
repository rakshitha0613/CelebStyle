import { Router } from "express";
import { celebrityRecords, outfitRecords } from "../data/catalogue.js";
import { manufacturerStore } from "./manufacturers.js";

export const trustRouter = Router();

trustRouter.get("/", (_request, response) => {
  response.json({
    data: {
      trustScore: 72,
      lastReviewed: "2026-05-29",
      commercialLaunch: {
        ready: false,
        status: "Blocked for public commercial launch",
        summary: "Demo/portfolio ready, but not commercial-launch production-ready until real database persistence, real payments, email verification, admin role enforcement, licensed assets, and a real AI try-on service are added.",
        blockers: [
          "Real database persistence",
          "Real payment gateway integration",
          "Email verification and password reset",
          "Server-side admin/manufacturer/customer role enforcement",
          "Licensed or owned product and celebrity-reference assets",
          "Real AI try-on service or continued fit-preview labelling",
        ],
      },
      sourceSummary: {
        celebrities: {
          count: celebrityRecords.length,
          currentSource: "apps/backend/src/data/celebs-seed.json, normalized in apps/backend/src/data/catalogue.ts",
          publicImageFallback: "Wikipedia article screenshots are generated through image.thum.io when seed images are missing.",
          verification: [
            "Admin review before publishing",
            "Cross-check name, industry, bio, and public page reference",
            "Image fallback labelled as public reference material",
          ],
        },
        outfits: {
          count: outfitRecords.length,
          currentSource: "Curated local outfit catalogue in apps/backend/src/data/catalogue.ts",
          verification: [
            "Linked to an existing celebrity record",
            "Mapped to occasion, category, color palette, price, and manufacturer ids",
            "Shown as celebrity-inspired replica styling, not original celebrity-owned garments",
          ],
        },
        manufacturers: {
          count: manufacturerStore.length,
          currentSource: "Curated manufacturer catalogue in apps/backend/src/routes/manufacturers.ts",
          verification: [
            "Verified flag exposed in API and UI",
            "Rating, location, contact email, and specialties shown to customers",
            "Admin CMS can update verification status",
          ],
        },
      },
      authentication: {
        implemented: [
          "Email/password registration and login",
          "PBKDF2 password hashing with per-user salt",
          "JWT access token issued by backend",
          "Safe profile response excludes password hash",
        ],
        demoLimitations: [
          "Users are stored in memory for the portfolio build",
          "Email OTP and password reset are documented production extensions",
          "Production should move users to a persistent database and HTTPS-only secure cookies",
        ],
      },
      virtualTryOn: {
        currentMode: "Manual fit-preview pipeline, not real AI garment warping",
        process: [
          "Customer uploads or captures a full-body image",
          "Frontend converts the image to base64",
          "Backend validates image format and size",
          "Backend simulates pose detection, body segmentation, and garment alignment",
          "Frontend displays confidence, processing time, and the selected outfit overlay",
        ],
        productionUpgrade: [
          "Replace simulation helpers with MediaPipe or OpenPose pose detection",
          "Use segmentation model such as DeepLab or U-Net",
          "Warp garments against detected body keypoints",
          "Store try-on history only for authenticated users with consent",
        ],
      },
      buyerProtection: [
        "Verified manufacturer labels",
        "Transparent commission split on orders",
        "Order tracking from placed to delivered",
        "Returns workflow",
        "Wishlist, reviews, notifications, coupons, loyalty, analytics, and community modules",
      ],
    },
  });
});
