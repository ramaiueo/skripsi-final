/**
 * Assign gambar lokal (uploads/image) ke setiap produk.
 * Jalankan setelah file PNG ada di uploads/image/
 */
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'image');

const PRODUCT_FILES: Record<string, string> = {
  'Sepatu Sprint 2X86U': 'product-sprint-running.jpg',
  'Sepatu Lari Velocity K941': 'product-velocity-running.jpg',
  'Sandal Jelajah Comfort S210': 'product-sandal-jelajah.jpg',
  'Sepatu Formal Oxford M520': 'product-formal-oxford.jpg',
  'Sneaker Urban Street U774': 'product-sneaker-urban.jpg',
  'Sepatu Hiking Terra H388': 'product-hiking-terra.jpg',
  'Sandal Slide Premium W102': 'product-sandal-slide.jpg',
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
    const relPath = path.join('uploads', 'image', filename);
    const ext = path.extname(filename).toLowerCase();
    const mimetype =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    const imageMeta = [
      {
        path: relPath,
        size: stat.size,
        filename,
        mimetype,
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
