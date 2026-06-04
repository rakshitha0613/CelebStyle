import { prisma } from "../src/data/prisma.js";

async function main() {
  const count = await prisma.user.count();
  const users = await prisma.user.findMany({ take: 5 });
  console.log(`user count: ${count}`);
  console.log(users);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
