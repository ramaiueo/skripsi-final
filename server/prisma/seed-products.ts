/**
 * Menambah 6 produk sepatu/sandal untuk PT. Sepatu Kencana.
 * Jalankan: npm run seed:products
 */
import { PrismaClient } from '@prisma/client';

const FACTORY_NAME = 'PT. Sepatu Kencana';

function categoryForProduct(name: string): 'SHOES' | 'SANDALS' {
  return /sandal/i.test(name) ? 'SANDALS' : 'SHOES';
}

const NEW_PRODUCTS = [
  {
    name: 'Sepatu Lari Velocity K941',
    description:
      'Sepatu lari ringan dengan sol EVA berteknologi penyerap benturan. Cocok untuk latihan harian dan marathon jarak menengah. Upper mesh breathable anti-keringat.',
    price: 3_500_000,
  },
  {
    name: 'Sandal Jelajah Comfort S210',
    description:
      'Sandal kasual dengan strap empuk dan footbed ergonomis. Ideal untuk aktivitas santai, perjalanan kota, maupun pantai. Material tahan air dan mudah dibersihkan.',
    price: 1_250_000,
  },
  {
    name: 'Sepatu Formal Oxford M520',
    description:
      'Sepatu formal kulit sintetis premium dengan desain oxford klasik. Cocok untuk acara kantor, wisuda, dan pertemuan resmi. Sol anti-slip dengan finishing mengkilap.',
    price: 4_800_000,
  },
  {
    name: 'Sneaker Urban Street U774',
    description:
      'Sneaker gaya urban dengan warna netral mudah dipadukan. Midsole foam untuk kenyamanan sepanjang hari. Cocok untuk gaya kasual modern usia muda.',
    price: 2_150_000,
  },
  {
    name: 'Sepatu Hiking Terra H388',
    description:
      'Sepatu hiking dengan grip outsole tinggi untuk medan berbatu dan tanah licin. Upper tahan air (water resistant), pelindung jari, dan bantalan pergelangan kaki.',
    price: 8_900_000,
  },
  {
    name: 'Sandal Slide Premium W102',
    description:
      'Sandal slide premium dengan logo embossed PT. Sepatu Kencana. Footbed memory foam, ringan, dan nyaman untuk indoor maupun outdoor santai.',
    price: 1_750_000,
  },
];

const prisma = new PrismaClient();

async function main() {
  const factory = await prisma.company.findFirst({
    where: { name: { equals: FACTORY_NAME, mode: 'insensitive' } },
  });
  if (!factory) {
    console.error(`Factory "${FACTORY_NAME}" tidak ditemukan.`);
    process.exit(1);
  }

  const template = await prisma.product.findFirst({
    where: { companyId: factory.id },
    orderBy: { id: 'asc' },
  });

  const placeholderImage = template?.image ?? [
    {
      path: 'uploads/image/placeholder-product.png',
      size: 0,
      filename: 'placeholder.png',
      mimetype: 'image/png',
    },
  ];

  console.log(`Factory: ${factory.name}\n`);

  for (const item of NEW_PRODUCTS) {
    const exists = await prisma.product.findFirst({
      where: {
        name: { equals: item.name, mode: 'insensitive' },
        companyId: factory.id,
      },
    });

    if (exists) {
      console.log(`Sudah ada: ${item.name} (id ${exists.id})`);
      continue;
    }

    const catName = categoryForProduct(item.name);
    const category = await prisma.category.findFirst({
      where: { name: catName },
    });
    if (!category) {
      console.error(`Kategori "${catName}" tidak ditemukan. Jalankan: npm run split:categories`);
      process.exit(1);
    }

    const created = await prisma.product.create({
      data: {
        name: item.name,
        description: item.description,
        price: item.price,
        companyId: factory.id,
        category: [category.name],
        image: placeholderImage as object,
      },
    });

    console.log(
      `✓ ${created.name} — ${category.label} — Rp ${created.price.toLocaleString('id-ID')} (id: ${created.id})`,
    );
  }

  const total = await prisma.product.count({
    where: { companyId: factory.id },
  });
  console.log(`\nTotal produk ${FACTORY_NAME}: ${total}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('Gagal:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
