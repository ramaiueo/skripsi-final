// prisma/seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.user.create({
    data: {
      name: 'Superadmin',
      email: 'superadmin@gmail.com',
      password: '$2a$12$syHoo4GUQoE7Ke.TPGwWPOLhI6dGNnZtYD2ccaXwQhm15ZA58NOlW', // In a real app, this should be a hash
      companyId: null,
      role: 'SUPERADMIN',
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('Seeding failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
