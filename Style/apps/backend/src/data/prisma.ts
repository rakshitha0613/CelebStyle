import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

let databaseWarningShown = false;

export function shouldUseDatabaseCatalogue() {
  return process.env.CATALOGUE_DATA_SOURCE === "database";
}

export function warnDatabaseFallback(error: unknown) {
  if (databaseWarningShown) return;
  databaseWarningShown = true;
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`Database catalogue unavailable; falling back to local seed data. ${message}`);
}
