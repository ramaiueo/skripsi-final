import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    include: { Company: { select: { name: true } } },
  });
  const categories = await prisma.category.findMany();
  const companies = await prisma.company.findMany();

  console.log('Companies:', companies);
  console.log('Categories:', categories);
  console.log('Products:', JSON.stringify(products, null, 2));
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
