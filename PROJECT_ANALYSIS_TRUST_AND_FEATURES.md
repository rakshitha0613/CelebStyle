# CelebStyle Project Analysis, Data Authentication, and Feature Status

Last updated: 2026-05-29

## 1. Project Overview

CelebStyle is a web-based celebrity-inspired fashion replica marketplace. The current project is a full-stack web application with:

- Frontend: Next.js 15, React 19, Tailwind CSS
- Backend: Node.js, Express 5, TypeScript
- Data mode: local curated seed data and in-memory demo stores
- Run ports: frontend on `http://localhost:3000`, backend on `http://localhost:4000`

The project does not include native Android or iOS app development. The backend APIs are structured so a mobile app can be added later.

## 2. Where the Data Is Taken From

### Celebrity Data

Current implementation:

- Main seed file: `Style/apps/backend/src/data/celebs-seed.json`
- Normalization file: `Style/apps/backend/src/data/catalogue.ts`
- Missing image fallback: Wikipedia article screenshots generated through `image.thum.io`

Data fields:

- Celebrity id
- Name
- Industry
- Bio
- Profile image
- Banner image
- Style tags

Authentication and verification policy:

- Admin must review the celebrity identity before publishing.
- Bio, industry, and public reference page should be cross-checked before production use.
- Image source must be credited or replaced with licensed media before commercial deployment.

### Outfit Data

Current implementation:

- Source file: `Style/apps/backend/src/data/catalogue.ts`
- The data is curated as celebrity-inspired replica styling.
- Outfit records are connected to celebrity ids and manufacturer ids.

Data fields:

- Outfit id
- Celebrity id
- Movie or event edit name
- Occasion
- Category
- Color palette
- Price
- Image URL
- Description
- Manufacturer ids

Trust note:

These are replica/inspiration records. The site should clearly state that it sells inspired outfits and not original celebrity-owned garments.

### Manufacturer Data

Current implementation:

- Source file: `Style/apps/backend/src/routes/manufacturers.ts`
- Each manufacturer includes name, location, rating, contact email, verification flag, and specialties.

Authentication and verification policy:

- Verified flag is shown in the UI.
- Admin CMS can update manufacturer verification.
- Production verification should include business registration, GST/tax validation, sample quality audit, address verification, and customer review monitoring.

## 3. Customer Trust Features Added

Implemented in this update:

- Backend trust endpoint: `GET /api/trust`
- Frontend Trust Center page: `/trust`
- Navbar link to the Trust Center
- Trust score, data source explanation, authentication summary, buyer protection summary, and virtual try-on workflow shown to customers

Why this matters:

- Customers can see where catalogue data comes from.
- Customers can see whether manufacturers are verified.
- The project avoids pretending demo data is production-certified.
- The platform explains the difference between current demo validation and production-grade verification.

## 4. Authentication Status

Implemented now:

- User registration
- User login
- JWT token issuing
- Safe profile response without password hash
- Stronger password validation
- PBKDF2 password hashing with per-user salt

Current limitation:

- Users are stored in memory for the portfolio/demo build.
- Restarting the backend clears registered users.

Production requirements:

- Store users in PostgreSQL or another persistent database.
- Add email OTP verification.
- Add forgot-password flow.
- Store JWT in secure HTTP-only cookies or implement a refresh token flow.
- Add rate limiting on login/register.
- Add admin/manufacturer role enforcement.

## 5. Virtual Try-On Working Process

Implemented now:

- Page: `/try-on`
- Backend endpoint: `POST /api/virtual-tryon/process`
- User uploads a full-body image or pastes a photo URL.
- Backend validates image format and size.
- Backend runs a demo preparation pipeline:
  1. Image validation
  2. Try-on studio input preparation
  3. Manual body placement controls
  4. Selected garment layer preparation
  5. Preview result generation
- Frontend displays:
  - Clipped garment preview
  - Horizontal fit control
  - Vertical fit control
  - Garment scale control
  - Opacity control
  - Processing time
  - Workflow steps
  - Try-on history
  - Compare two outfits

Important limitation:

The current catalogue uses celebrity/profile reference images as outfit images. A real virtual try-on cannot be produced from those alone. True try-on needs isolated garment product images, garment masks, and either an on-device computer vision model or an external AI try-on service.

Production upgrade path:

- Replace simulation helpers with MediaPipe or OpenPose pose detection.
- Add DeepLab or U-Net body segmentation.
- Add clean product-only garment images with transparent masks.
- Warp garments using detected body keypoints.
- Blend output with lighting and edge correction.
- Store try-on history only with user consent.

## 6. Completed Web Features

The web project currently includes:

- Home page
- Celebrity listing and profile pages
- Outfit listing and detail pages
- Search and filtering
- Cart
- Checkout
- Order placement and order tracking
- Storefronts and storefront builder
- Admin CMS for celebrities, outfits, and manufacturers
- Wishlist
- Reviews
- Returns
- Community
- Trending
- Movies
- Bulk orders
- Size estimator
- Notifications API
- Analytics API
- Coupons API
- Loyalty API
- Virtual try-on
- Trust Center

## 7. API Summary

Core API base URL: `http://localhost:4000`

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile/:id`
- `PUT /api/auth/profile/:id`
- `GET /api/celebrities`
- `GET /api/outfits`
- `GET /api/manufacturers`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/storefronts`
- `GET /api/returns`
- `GET /api/community`
- `GET /api/reviews`
- `GET /api/wishlist`
- `GET /api/notifications`
- `GET /api/analytics`
- `POST /api/virtual-tryon/process`
- `GET /api/coupons`
- `GET /api/loyalty`
- `GET /api/trust`

## 8. Run Instructions

From `Style`:

```bash
npm install
npm run dev:backend
npm run dev:frontend
```

On Windows PowerShell, if `npm.ps1` is blocked, use:

```bash
npm.cmd run dev:backend
npm.cmd run dev:frontend
```

## 9. Packaging Note

The clean project zip should include source code and documentation. It should exclude generated folders such as:

- `node_modules`
- `.next`
- `dist`
- temporary log files
- old zip files

This keeps the submitted package smaller and reproducible with `npm install`.
