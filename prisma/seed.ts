import { PrismaClient } from '@prisma/client';

// Pass DIRECT_URL or fallback to DATABASE_URL
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL || process.env.DATABASE_URL,
    },
  },
});

async function main() {
  const user = await prisma.user.upsert({
    where: { clerkId: 'user_test_clerk_id_123' },
    update: {},
    create: {
      clerkId: 'user_test_clerk_id_123',
      email: 'dev@bubbles.ai',
      name: 'Test Developer',
    },
  });

  console.log('✅ Automated seed user created/verified:', user);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });