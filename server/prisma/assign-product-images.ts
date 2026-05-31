/**
 * Assign gambar lokal (uploads/image) ke setiap produk.
 * Jalankan setelah file PNG ada di uploads/image/
 */
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'image');

const PRODUCT_FILES: Record<string, string> = {
  'Sepatu Sprint 2X86U': 'product-sprint-running.png',
  'Sepatu Lari Velocity K941': 'product-velocity-running.png',
  'Sandal Jelajah Comfort S210': 'product-sandal-jelajah.png',
  'Sepatu Formal Oxford M520': 'product-formal-oxford.png',
  'Sneaker Urban Street U774': 'product-sneaker-urban.png',
  'Sepatu Hiking Terra H388': 'product-hiking-terra.png',
  'Sandal Slide Premium W102': 'product-sandal-slide.png',
};

const prisma = new PrismaClient();

async function main() {
  for (const [name, filename] of Object.entries(PRODUCT_FILES)) {
    const fullPath = path.join(UPLOAD_DIR, filename);
    if (!fs.existsSync(fullPath)) {
      console.error(`File tidak ada: ${fullPath}`);
      continue;
    }

    const stat = fs.statSync(fullPath);
    const relPath = `uploads\\image\\${filename}`;
    const imageMeta = [
      {
        path: relPath,
        size: stat.size,
        filename,
        mimetype: 'image/png',
      },
    ];

    const product = await prisma.product.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
    });

    if (!product) {
      console.warn(`Produk tidak ditemukan: ${name}`);
      continue;
    }

    await prisma.product.update({
      where: { id: product.id },
      data: { image: imageMeta as object },
    });

    console.log(`✓ ${name} → ${filename}`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
