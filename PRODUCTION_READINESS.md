# CelebStyle Production Readiness

Last updated: 2026-06-01

## Current Status

CelebStyle is production-shaped but not fully production-ready for a public commercial launch. It is now hardened enough for a portfolio/demo deployment and contains clear documentation for remaining production work.

## Completed In This Hardening Pass

- Frontend and backend type checks pass.
- All main pages respond successfully.
- Backend security headers added.
- CORS allow-list added through `CORS_ORIGIN`.
- Auth route rate limiting added.
- Request body limit configured for try-on uploads.
- Clear `413` response added for oversized images.
- Stable JSON `404` response added.
- Root health/list endpoints added for:
  - reviews
  - wishlist
  - notifications
  - analytics
  - loyalty
- Trust documentation corrected to avoid false production claims.
- Virtual try-on documentation corrected to identify the current feature as a manual fit-preview studio.

## Environment Variables

Backend:

```env
PORT=4000
JWT_SECRET=replace-with-a-long-random-secret
CORS_ORIGIN=http://localhost:3000
DATABASE_URL=file:./prisma/dev.db
```

Frontend:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

For production, use HTTPS origins:

```env
CORS_ORIGIN=https://your-frontend-domain.com
NEXT_PUBLIC_API_BASE_URL=https://your-api-domain.com
```

## Build and Run

```bash
cd Style
npm install
npm run typecheck
npm run build
npm run dev:backend
npm run dev:frontend
```

On Windows PowerShell, use `npm.cmd` if script execution blocks `npm.ps1`.

## Public Launch Blockers

These must be completed before calling the project fully production-ready:

- Replace all in-memory demo stores with persistent database-backed services.
- Add real email verification and password reset.
- Add real payment gateway integration.
- Add admin authentication and role-based authorization.
- Replace reference images with licensed/owned product assets.
- Add true AI virtual try-on service or keep feature labelled as fit preview.
- Add logs, monitoring, backup strategy, and incident response.
- Run dependency/security audit and penetration test.

## Commercial Launch Gate

Run this before any public launch claim:

```bash
cd Style
npm run commercial:check
```

The check intentionally fails until the project is connected to real database persistence, live payments, email verification, role enforcement, licensed asset evidence, and a real AI try-on provider. Passing `npm run prod:check` only means the demo build compiles; it does not mean the platform is commercially launch-ready.

## Database Catalogue Mode

The project now supports a professional catalogue flow:

1. Curated/imported records are written into PostgreSQL through Prisma.
2. Records carry verification metadata such as `verificationStatus`, `sourceType`, `licenseStatus`, `verifiedBy`, `verifiedAt`, and `reviewNotes`.
3. Public catalogue APIs return approved database records when `CATALOGUE_DATA_SOURCE=database`.
4. If database mode is not enabled, the app falls back to local curated seed files for portfolio/demo use.

Setup:

```bash
cd Style
npm run prisma:generate --workspace apps/backend
npm run db:push --workspace apps/backend
npm run catalogue:import --workspace apps/backend
```

Required environment:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/celebstyle
CATALOGUE_DATA_SOURCE=database
CATALOGUE_IMPORT_ADMIN_ID=system-import
```

The import command marks the current curated seed records as `approved` so the app can run from the database, but the records still need real source URLs, licensed asset evidence, and named admin approvals before commercial launch.

## Recommended Deployment

Frontend:

- Vercel, Azure Static Web Apps, or containerized Next.js

Backend:

- Azure App Service, Container Apps, Render, Railway, Fly.io, or Docker on VM

Database:

- PostgreSQL for production
- Local seed fallback only for demo use

Secrets:

- Azure Key Vault, platform secrets, or environment secret store

## Final Readiness Judgment

Demo/portfolio ready: yes

Production-shaped: yes

Commercial production-ready without further work: no
