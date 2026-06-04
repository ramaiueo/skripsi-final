/**
 * Hapus user by email. Jalankan: npx ts-node prisma/delete-user.ts <email>
 */
import { PrismaClient } from '@prisma/client';

const email = process.argv[2];
if (!email) {
  console.error('Usage: npx ts-node prisma/delete-user.ts <email>');
  process.exit(1);
}

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.log(`User tidak ditemukan: ${email}`);
    return;
  }
  await prisma.user.delete({ where: { id: user.id } });
  console.log(`Dihapus: ${user.email} (${user.name}, ${user.role})`);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
