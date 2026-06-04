import { prisma } from "../src/data/prisma.js";

async function main() {
  const celebCount = await prisma.celebrity.count();
  const mfrCount = await prisma.manufacturer.count();
  const outfitCount = await prisma.outfit.count();
  const userCount = await prisma.user.count();
  const rtCount = await prisma.refreshToken.count();
  console.log({ celebCount, mfrCount, outfitCount, userCount, rtCount });
  const users = await prisma.user.findMany({ take: 5 });
  console.log('users sample:', users);
  const tokens = await prisma.refreshToken.findMany({ take: 5 });
  console.log('refresh tokens sample:', tokens);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
