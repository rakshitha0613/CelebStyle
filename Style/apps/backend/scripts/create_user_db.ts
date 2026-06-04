import crypto from "crypto";
import { prisma } from "../src/data/prisma.js";

function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 32, "sha256").toString("hex");
  return `pbkdf2_sha256$120000$${salt}$${hash}`;
}

async function main() {
  const id = `usr-${Date.now()}`;
  const passwordHash = hashPassword("Password1");
  const user = await prisma.user.create({ data: { id, name: "Seed User", email: "seeduser@example.com", phone: null, passwordHash, wishlist: "[]" } });
  console.log('created user', user.id, user.email);
  const token = crypto.randomBytes(48).toString("hex");
  await prisma.refreshToken.create({ data: { token, userId: user.id } });
  console.log('created refresh token');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
