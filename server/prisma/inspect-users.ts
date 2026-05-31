import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    include: { Company: { select: { id: true, name: true, type: true } } },
    orderBy: { role: 'asc' },
  });

  console.log(`Total users: ${users.length}\n`);
  for (const u of users) {
    const pwdLooksHashed = u.password.startsWith('$2');
    console.log(`${u.email}`);
    console.log(`  role: ${u.role} / ${u.subRole}`);
    console.log(`  companyId: ${u.companyId ?? 'null'}`);
    console.log(
      `  company: ${u.Company?.name ?? 'MISSING OR INVALID COMPANY'}`,
    );
    console.log(`  password hashed: ${pwdLooksHashed}`);
    console.log('');
  }

  console.log('JWT_SECRET set:', !!process.env.JWT_SECRET);
  console.log('JWT_REFRESH_SECRET set:', !!process.env.JWT_REFRESH_SECRET);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
