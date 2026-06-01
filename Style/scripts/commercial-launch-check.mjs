const blockers = [
  {
    id: "persistent-database",
    label: "Real database persistence",
    env: "DATABASE_URL",
    isSatisfied: (value) =>
      Boolean(value) &&
      !value.startsWith("file:") &&
      !value.includes("dev.db") &&
      process.env.CATALOGUE_DATA_SOURCE === "database",
    guidance: "Set DATABASE_URL to a production database such as PostgreSQL and set CATALOGUE_DATA_SOURCE=database.",
  },
  {
    id: "payments",
    label: "Real payment gateway",
    env: "PAYMENT_PROVIDER",
    isSatisfied: (value) => Boolean(value) && !/demo|mock|test/i.test(value),
    guidance: "Configure a live payment provider and replace demo payment confirmation.",
  },
  {
    id: "email-verification",
    label: "Email verification",
    env: "EMAIL_VERIFICATION_PROVIDER",
    isSatisfied: Boolean,
    guidance: "Configure transactional email/OTP verification and password reset flows.",
  },
  {
    id: "admin-roles",
    label: "Admin role enforcement",
    env: "ADMIN_RBAC_ENABLED",
    isSatisfied: (value) => value === "true",
    guidance: "Enforce server-side roles for admin, manufacturer, and customer actions.",
  },
  {
    id: "licensed-assets",
    label: "Licensed or owned assets",
    env: "ASSET_LICENSE_REGISTRY",
    isSatisfied: Boolean,
    guidance: "Track image/product asset license evidence before public sale.",
  },
  {
    id: "ai-tryon",
    label: "Real AI try-on service",
    env: "AI_TRYON_PROVIDER",
    isSatisfied: (value) => Boolean(value) && !/demo|mock|manual/i.test(value),
    guidance: "Configure a real pose/segmentation/garment-warping service or keep the feature labelled as fit preview.",
  },
];

const missing = blockers.filter((blocker) => !blocker.isSatisfied(process.env[blocker.env]));

if (missing.length === 0) {
  console.log("Commercial launch check passed.");
  process.exit(0);
}

console.error("Commercial launch check failed.");
console.error("CelebStyle must not be described as commercial-launch production-ready yet.");
console.error("");
console.error("Blocking requirements:");
for (const blocker of missing) {
  console.error(`- ${blocker.label} (${blocker.env}): ${blocker.guidance}`);
}

process.exit(1);
