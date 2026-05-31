/**
 * Memisah kategori gabungan & migrasi produk:
 * FOOD_BEVERAGE → FOOD, FOOTWEAR → SHOES/SANDAL (berdasarkan nama produk)
 * Jalankan: npm run split:categories
 */
import { PrismaClient } from '@prisma/client';

const NEW_DEFAULTS = [
  { name: 'CLOTHING', label: 'Pakaian' },
  { name: 'FOOD', label: 'Makanan' },
  { name: 'BEVERAGE', label: 'Minuman' },
  { name: 'ELECTRONIC', label: 'Elektronik' },
  { name: 'SHOES', label: 'Sepatu' },
  { name: 'SANDALS', label: 'Sandal' },
];

const OBSOLETE_NAMES = ['FOOD_BEVERAGE', 'FOOTWEAR'];

function footwearReplacement(productName: string): 'SHOES' | 'SANDALS' {
  return /sandal/i.test(productName) ? 'SANDALS' : 'SHOES';
}

const prisma = new PrismaClient();

async function main() {
  console.log('Membuat/memperbarui kategori default...\n');
  for (const cat of NEW_DEFAULTS) {
    await prisma.category.upsert({
      where: { name: cat.name },
      create: cat,
      update: { label: cat.label },
    });
    console.log(`  ✓ ${cat.label} (${cat.name})`);
  }

  const products = await prisma.product.findMany({
    select: { id: true, name: true, category: true },
  });

  console.log(`\nMigrasi ${products.length} produk...`);
  let migrated = 0;

  for (const product of products) {
    const cats = [...product.category];
    let next = [...cats];
    let changed = false;

    if (next.includes('FOOTWEAR')) {
      next = next.filter((c) => c !== 'FOOTWEAR');
      const replacement = footwearReplacement(product.name);
      if (!next.includes(replacement)) next.push(replacement);
      changed = true;
    }

    if (next.includes('FOOD_BEVERAGE')) {
      next = next.filter((c) => c !== 'FOOD_BEVERAGE');
      if (!next.includes('FOOD')) next.push('FOOD');
      changed = true;
    }

    if (changed) {
      await prisma.product.update({
        where: { id: product.id },
        data: { category: next },
      });
      console.log(`  ✓ ${product.name}: ${cats.join(', ')} → ${next.join(', ')}`);
      migrated++;
    }
  }

  console.log(`\nProduk dimigrasi: ${migrated}`);

  for (const obsolete of OBSOLETE_NAMES) {
    const row = await prisma.category.findUnique({ where: { name: obsolete } });
    if (!row) continue;

    const inUse = await prisma.product.count({
      where: { category: { has: obsolete } },
    });
    if (inUse > 0) {
      console.log(`  ⚠ ${obsolete} masih dipakai ${inUse} produk — tidak dihapus`);
      continue;
    }

    await prisma.category.delete({ where: { name: obsolete } });
    console.log(`  ✓ Kategori lama dihapus: ${obsolete}`);
  }

  const list = await prisma.category.findMany({ orderBy: { label: 'asc' } });
  console.log('\nKategori saat ini:');
  for (const c of list) {
    console.log(`  - ${c.label} (${c.name})`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('Gagal:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
