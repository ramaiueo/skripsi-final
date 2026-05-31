/**
 * Reset password semua user admin ke password standar (bcrypt).
 * Default: Chaintrack@123
 * Jalankan: npm run reset:passwords
 */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const DEFAULT_PASSWORD = process.env.RESET_PASSWORD || 'Chaintrack@123';

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  const users = await prisma.user.findMany({
    include: { Company: { select: { name: true } } },
    orderBy: { email: 'asc' },
  });

  if (users.length === 0) {
    console.log('Tidak ada user di database.');
    return;
  }

  for (const user of users) {
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed },
    });
  }

  console.log(`Password direset untuk ${users.length} akun.\n`);
  console.log(`Password baru: ${DEFAULT_PASSWORD}\n`);
  console.log('--- Daftar akun login ---');
  users.forEach((u) => {
    console.log(`[${u.role}${u.subRole ? ` / ${u.subRole}` : ''}] ${u.email}`);
    if (u.Company) console.log(`    Company: ${u.Company.name}`);
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('Gagal:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
