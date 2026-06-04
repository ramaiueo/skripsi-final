import { PrismaClient } from '@prisma/client';
import { isMultiChainBrandProduct, productImageFilename } from '../src/common/utils/product-image-prompt';

const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({ orderBy: { id: 'asc' } });
  for (const p of products.filter((x) => isMultiChainBrandProduct(x.name))) {
    console.log(`${p.id}\t${productImageFilename(p.id, p.name)}\t${p.name}`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
