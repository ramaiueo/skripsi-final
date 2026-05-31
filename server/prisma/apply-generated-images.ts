/**
 * Update DB dari file product-gen-{id}-*.png di uploads/image
 */
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { productImageFilename } from '../src/common/utils/product-image-prompt';

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'image');
const prisma = new PrismaClient();

function buildImageMeta(filename: string, size: number) {
  return [
    {
      path: path.join('uploads', 'image', filename),
      size,
      filename,
      mimetype: 'image/png',
    },
  ];
}

async function main() {
  const products = await prisma.product.findMany({ orderBy: { id: 'asc' } });

  for (const product of products) {
    const filename = productImageFilename(product.id, product.name);
    const fullPath = path.join(UPLOAD_DIR, filename);

    if (!fs.existsSync(fullPath)) {
      console.warn(`Lewati (file tidak ada): ${filename}`);
      continue;
    }

    const stat = fs.statSync(fullPath);
    await prisma.product.update({
      where: { id: product.id },
      data: { image: buildImageMeta(filename, stat.size) as object },
    });

    console.log(`✓ ${product.name} → ${filename}`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
