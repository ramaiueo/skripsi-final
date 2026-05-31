/**
 * Menghapus semua company kecuali PT. Sepatu Kencana.
 * Jalankan: npx ts-node --compiler-options "{\"module\":\"CommonJS\"}" prisma/cleanup-companies.ts
 */
import { PrismaClient } from '@prisma/client';

const KEEP_NAME = 'PT. Sepatu Kencana';

const prisma = new PrismaClient();

async function main() {
  const keepCompany = await prisma.company.findFirst({
    where: {
      name: { equals: KEEP_NAME, mode: 'insensitive' },
    },
  });

  if (!keepCompany) {
    const all = await prisma.company.findMany({
      select: { id: true, name: true, type: true },
      orderBy: { name: 'asc' },
    });
    console.error(`Company "${KEEP_NAME}" tidak ditemukan.`);
    console.error('Company yang ada di database:');
    all.forEach((c) => console.error(`  - ${c.name} (${c.type}) [${c.id}]`));
    process.exit(1);
  }

  const toDelete = await prisma.company.findMany({
    where: { id: { not: keepCompany.id } },
    select: { id: true, name: true, type: true },
  });

  if (toDelete.length === 0) {
    console.log(`Tidak ada company lain. Hanya "${keepCompany.name}" yang ada.`);
    return;
  }

  console.log(`Menyimpan: ${keepCompany.name} (${keepCompany.id})`);
  console.log(`Menghapus ${toDelete.length} company:`);
  toDelete.forEach((c) => console.log(`  - ${c.name} (${c.type})`));

  for (const company of toDelete) {
    await prisma.$transaction(async (tx) => {
      await tx.user.deleteMany({ where: { companyId: company.id } });
      await tx.company.delete({ where: { id: company.id } });
    });
    console.log(`  ✓ Dihapus: ${company.name}`);
  }

  const remaining = await prisma.company.count();
  console.log(`\nSelesai. Total company tersisa: ${remaining}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('Gagal:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
