/**
 * Unduh & assign gambar unik per produk sepatu.
 * Jalankan: npm run update:product-images
 */
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';
import * as http from 'http';

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'image');

/** Gambar bebas pakai untuk demo/prototipe (Unsplash & Pexels) */
const PRODUCT_IMAGES: Record<string, { url: string; filename: string }> = {
  'Sepatu Sprint 2X86U': {
    url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80&auto=format&fit=crop',
    filename: 'product-sprint-running.jpg',
  },
  'Sepatu Lari Velocity K941': {
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80&auto=format&fit=crop',
    filename: 'product-velocity-running.jpg',
  },
  'Sandal Jelajah Comfort S210': {
    url: 'https://images.pexels.com/photos/19090/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=800',
    filename: 'product-sandal-jelajah.jpg',
  },
  'Sepatu Formal Oxford M520': {
    url: 'https://images.pexels.com/photos/298845/pexels-photo-298845.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'product-formal-oxford.jpg',
  },
  'Sneaker Urban Street U774': {
    url: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'product-sneaker-urban.jpg',
  },
  'Sepatu Hiking Terra H388': {
    url: 'https://images.pexels.com/photos/977797/pexels-photo-977797.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'product-hiking-terra.jpg',
  },
  'Sandal Slide Premium W102': {
    url: 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800',
    filename: 'product-sandal-slide.jpg',
  },
};

function downloadFile(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);

    client
      .get(url, { headers: { 'User-Agent': 'ChainTrack-Seed/1.0' } }, (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          file.close();
          fs.unlink(dest, () => undefined);
          downloadFile(res.headers.location, dest).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          file.close();
          fs.unlink(dest, () => undefined);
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

function mimetypeFor(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

function buildImageMeta(filename: string, size: number) {
  const relPath = path.join('uploads', 'image', filename);
  return [
    {
      path: relPath,
      size,
      filename,
      mimetype: mimetypeFor(filename),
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

    console.log(
      `  ✓ disimpan → ${spec.filename} (${(stat.size / 1024).toFixed(0)} KB)\n`,
    );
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
