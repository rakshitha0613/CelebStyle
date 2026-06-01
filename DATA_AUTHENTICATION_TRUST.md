# CelebStyle Data Authentication and Trust

Last updated: 2026-06-01

This document describes what the current project actually implements and what must be added before a real public production launch.

## Current Data Sources

Celebrity data is loaded from `Style/apps/backend/src/data/celebs-seed.json` and normalized in `Style/apps/backend/src/data/catalogue.ts`.

Outfit data is curated in `Style/apps/backend/src/data/catalogue.ts`. These entries are celebrity-inspired replica looks, not original celebrity-owned products.

Manufacturer data is curated in `Style/apps/backend/src/routes/manufacturers.ts`. Each record includes a verification flag, rating, location, contact email, and specialties.

Images currently come from seed URLs. When a seed image is missing, the backend falls back to a Wikipedia article screenshot through `image.thum.io`.

## Professional Database Catalogue Flow

The project now supports moving catalogue data out of local files and into a backend-controlled database workflow.

The intended production path is:

1. Configure PostgreSQL through `DATABASE_URL`.
2. Run Prisma schema sync with `npm run db:push --workspace apps/backend`.
3. Import the curated catalogue through `npm run catalogue:import --workspace apps/backend`.
4. Set `CATALOGUE_DATA_SOURCE=database`.
5. Public APIs such as `GET /api/celebrities`, `GET /api/outfits`, and `GET /api/manufacturers` read from database records where `verificationStatus = "approved"`.

This creates the correct commercial architecture:

```txt
Curated source/import
  -> backend import job
  -> PostgreSQL records with verification metadata
  -> admin review and approval
  -> public API returns approved records only
  -> website displays approved records
```

The local seed files remain as a demo fallback. They should not be treated as the commercial source of truth once database mode is enabled.

## Customer Trust Features Implemented

- Trust Center page: `/trust`
- Trust API: `GET /api/trust`
- Verified manufacturer labels
- Transparent data-source explanation
- Order tracking
- Returns workflow
- Commission breakdown on orders
- Password hashing with PBKDF2 and per-user salt
- JWT token issue on login/register
- Basic security headers
- CORS allow-list through `CORS_ORIGIN`
- Request body limit and clear image-size errors
- Auth rate limiting

## Authentication Status

Implemented:

- Register
- Login
- Password strength check
- PBKDF2 password hashing
- JWT token generation
- Safe profile response without password hash

Still required for public production:

- Persistent user database for auth accounts
- Email verification
- Password reset
- Refresh-token rotation or secure HTTP-only cookie sessions
- Role enforcement for admin/manufacturer/customer actions
- Audit logs for admin actions

## How Authentication Works In The Current Demo

The current project has a basic customer authentication flow in `Style/apps/backend/src/routes/auth.ts`.

1. A customer registers with name, email, and password.
2. The backend validates the email format and checks that the password has at least 8 characters, 1 uppercase letter, and 1 number.
3. The password is never returned to the frontend. It is hashed with PBKDF2 using a per-user salt.
4. The user record is stored in an in-memory array named `userStore`.
5. On successful register or login, the backend signs a JWT token containing the user id, email, and a role value of `user`.
6. Profile responses remove `passwordHash` before sending user data back to the browser.

This is useful for demonstrating the authentication idea, but it is not enough for commercial launch because the user store disappears when the server restarts and the admin routes do not enforce roles yet.

## How Authentication Should Protect Project Details

For a real commercial version, authentication and data verification should be separated into two related controls:

- Identity authentication: proves who the person is.
- Authorization: proves what that person is allowed to do.
- Content verification: proves whether the detail shown on the website is source-checked and approved.

Recommended production flow:

1. Store users in PostgreSQL with fields such as `id`, `email`, `passwordHash`, `role`, `emailVerifiedAt`, `createdAt`, and `disabledAt`.
2. Assign roles such as `customer`, `manufacturer`, `admin`, and `super_admin`.
3. When a user logs in, load the user from the database, verify the password hash, confirm the email is verified, and issue a short-lived session or JWT.
4. On every protected backend route, run `requireAuth` middleware to verify the session/token.
5. On admin routes, run `requireRole("admin")` or `requireRole("super_admin")`.
6. Never trust the frontend to protect admin actions. The `/admin` page may be hidden from customers, but the backend must still reject unauthorized API calls.
7. Record every admin change in an audit log with `adminId`, `action`, `entityType`, `entityId`, `before`, `after`, `createdAt`, and `ipAddress`.

Example protected route policy:

| Route | Who may access | Why |
| --- | --- | --- |
| `GET /api/outfits` | Public | Customers can browse catalogue items. |
| `POST /api/outfits` | Admin only | Creates public catalogue details. |
| `PUT /api/outfits/:id` | Admin only | Changes details shown on the website. |
| `DELETE /api/outfits/:id` | Super admin only | Removes public catalogue records. |
| `PATCH /api/community/:id/moderate` | Admin only | Controls public community content. |
| `PATCH /api/returns/:id/status` | Admin/support only | Changes financial/customer service state. |

## How Admin Verification Should Work

The admin should not simply type details and publish them directly. A safer production workflow is:

1. Draft: A catalogue item is created but not visible to customers.
2. Source check: An admin records the source URL and confirms that the celebrity, event, movie, or appearance reference is accurate.
3. Image rights check: An admin records whether the image is owned, licensed, partner-provided, or only a public reference that cannot be used commercially.
4. Manufacturer check: The assigned manufacturer is confirmed as real, reachable, and approved for that category.
5. Approval: A senior admin changes the item status to `approved`.
6. Publish: Only approved items are returned by public catalogue APIs.

Recommended data fields:

```ts
verificationStatus: "draft" | "source_checked" | "image_rights_checked" | "manufacturer_verified" | "approved" | "rejected";
sourceUrl: string;
sourceType: "official" | "press" | "public_reference" | "internal";
licenseStatus: "owned" | "licensed" | "partner_provided" | "public_reference_only" | "unknown";
verifiedBy: string;
verifiedAt: string;
reviewNotes: string;
```

This prevents the website from showing unreviewed details as if they were official or commercially licensed.

The database schema now includes those verification fields on celebrities, outfits, and manufacturers, plus `publishedAt`. The current import script can move seed data into the database as approved demo records, but for real launch those imported records should be enriched with source URLs, licensing evidence, and named admin approvals.

## Security Risk If Admin Is Not Protected

If admin routes remain open, an attacker could directly call the backend API and:

- Add fake celebrity or outfit records.
- Change product prices.
- Mark unverified manufacturers as verified.
- Delete catalogue records.
- Approve inappropriate community posts.
- Change return statuses.

This is why frontend-only protection is not enough. Security must be enforced on the backend API where data is created, changed, or deleted.

## Data Verification Policy

Before public launch, each catalogue item should have:

- Source URL
- Source type
- Verification status
- Verification date
- Reviewer/admin id
- Image/license status
- Manufacturer verification evidence

Recommended verification statuses:

- `draft`
- `source_checked`
- `image_rights_checked`
- `manufacturer_verified`
- `approved`
- `rejected`

## What Must Not Be Claimed Yet

The current project should not claim:

- Licensed Getty/Vogue/IMDb partnerships
- PCI-DSS certification
- ISO/SOC certification
- True AI garment warping
- Fully verified celebrity appearance archive
- Production payment processing

Those can be added later, but they are not present in the codebase today.

## Production Trust Checklist

- Replace demo/in-memory stores with PostgreSQL.
- Move secrets to environment variables or a secret manager.
- Enforce HTTPS at the hosting layer.
- Add email verification and password reset.
- Add payment gateway integration and never store card data.
- Add moderation tools for reviews/community posts.
- Add real image licensing metadata.
- Add backups, monitoring, and incident response.
- Run dependency audit and penetration testing before launch.
