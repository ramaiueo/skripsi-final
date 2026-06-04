/**
 * Salin gambar product-gen-* dari folder assets Cursor ke uploads/image + update DB.
 * Jalankan setelah generate gambar (assets/*.png).
 *
 * ASSETS_DIR default: ../../../.cursor/projects/c-Users-Rama-Desktop-Skripsi-web-1/assets
 * atau set env ASSETS_DIR
 */
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import {
  isMultiChainBrandProduct,
  productImageFilename,
} from '../src/common/utils/product-image-prompt';

const prisma = new PrismaClient();

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'image');

/** Folder assets Cursor (satu level di atas workspace Desktop). */
const DEFAULT_ASSETS = path.join(
  process.env.USERPROFILE || '',
  '.cursor',
  'projects',
  'c-Users-Rama-Desktop-Skripsi-web-1',
  'assets',
);

function buildImageMeta(filename: string, size: number) {
  return [
    {
      path: path.join('uploads', 'image', filename).replace(/\\/g, '/'),
      size,
      filename,
      mimetype: 'image/png',
    },
  ];
}

async function main() {
  const assetsDir = process.env.ASSETS_DIR?.trim() || DEFAULT_ASSETS;

  if (!fs.existsSync(assetsDir)) {
    console.error(`Folder assets tidak ditemukan: ${assetsDir}`);
    console.error('Set ASSETS_DIR ke folder yang berisi product-gen-*.png');
    process.exit(1);
  }

  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  const products = await prisma.product.findMany({ orderBy: { id: 'asc' } });
  const brandProducts = products.filter((p) => isMultiChainBrandProduct(p.name));

  let ok = 0;
  for (const product of brandProducts) {
    const filename = productImageFilename(product.id, product.name);
    const src = path.join(assetsDir, filename);
    const dest = path.join(UPLOAD_DIR, filename);

    if (!fs.existsSync(src)) {
      console.warn(`⊘ File tidak ada: ${src}`);
      continue;
    }

    fs.copyFileSync(src, dest);
    const stat = fs.statSync(dest);
    await prisma.product.update({
      where: { id: product.id },
      data: { image: buildImageMeta(filename, stat.size) as object },
    });
    console.log(`✓ ${product.name} → ${filename} (${(stat.size / 1024).toFixed(0)} KB)`);
    ok++;
  }

  console.log(`\nSelesai: ${ok}/${brandProducts.length} produk brand diperbarui.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
