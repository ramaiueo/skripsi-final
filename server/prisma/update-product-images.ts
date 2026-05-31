/**
 * Unduh & assign gambar unik per produk sepatu.
 * Jalankan: npm run update:product-images
 */
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'image');

/** Unsplash — gambar bebas pakai untuk demo/prototipe */
const PRODUCT_IMAGES: Record<string, { url: string; filename: string }> = {
  'Sepatu Sprint 2X86U': {
    url: 'https://images.unsplash.com/photo-1606107557195-0aefdd9c5b83?w=800&q=80',
    filename: 'product-sprint-running.png',
  },
  'Sepatu Lari Velocity K941': {
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
    filename: 'product-velocity-running.png',
  },
  'Sandal Jelajah Comfort S210': {
    url: 'https://images.unsplash.com/photo-1603487742131-416a4d4f690f?w=800&q=80',
    filename: 'product-sandal-jelajah.png',
  },
  'Sepatu Formal Oxford M520': {
    url: 'https://images.unsplash.com/photo-1614252238956-bfd86e2071ec?w=800&q=80',
    filename: 'product-formal-oxford.png',
  },
  'Sneaker Urban Street U774': {
    url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d2a?w=800&q=80',
    filename: 'product-sneaker-urban.png',
  },
  'Sepatu Hiking Terra H388': {
    url: 'https://images.unsplash.com/photo-1520639888713-785113c4c371?w=800&q=80',
    filename: 'product-hiking-terra.png',
  },
  'Sandal Slide Premium W102': {
    url: 'https://images.unsplash.com/photo-1627225924765-ef0ad43ad6be?w=800&q=80',
    filename: 'product-sandal-slide.png',
  },
};

function downloadFile(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(url, { headers: { 'User-Agent': 'ChainTrack-Seed/1.0' } }, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          file.close();
          downloadFile(res.headers.location, dest).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          file.close();
          reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          return;
        }
        res.pipe(file);
        file.on('finish', () => file.close(() => resolve()));
      })
      .on('error', (err) => {
        fs.unlink(dest, () => reject(err));
      });
    file.on('error', reject);
  });
}

function buildImageMeta(filename: string, size: number) {
  const relPath = `uploads/image/${filename}`.replace(/\//g, path.sep);
  return [
    {
      path: relPath,
      size,
      filename,
      mimetype: 'image/png',
    },
  ];
}

const prisma = new PrismaClient();

async function main() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  const products = await prisma.product.findMany({
    where: { name: { in: Object.keys(PRODUCT_IMAGES) } },
    orderBy: { id: 'asc' },
  });

  console.log(`Memperbarui gambar untuk ${products.length} produk...\n`);

  for (const product of products) {
    const spec = PRODUCT_IMAGES[product.name];
    if (!spec) continue;

    const dest = path.join(UPLOAD_DIR, spec.filename);
    console.log(`↓ ${product.name}`);
    console.log(`  ${spec.url}`);

    await downloadFile(spec.url, dest);
    const stat = fs.statSync(dest);
    const imageMeta = buildImageMeta(spec.filename, stat.size);

    await prisma.product.update({
      where: { id: product.id },
      data: { image: imageMeta as object },
    });

    console.log(`  ✓ disimpan → ${spec.filename} (${(stat.size / 1024).toFixed(0)} KB)\n`);
  }

  console.log('Selesai — refresh List Product di browser.');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('Gagal:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
