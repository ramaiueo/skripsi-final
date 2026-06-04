/**
 * Backfill SupplyChainLink untuk DB yang sudah punya company dari seed-multi-chain.
 * Jalankan setelah migrate: npm run seed:supply-chain-links
 */
import { PrismaClient, CompanyType } from '@prisma/client';
import { BRANDS, FACTORY_NAME } from './seed-multi-chain';

const prisma = new PrismaClient();

async function findCompany(name: string, type: CompanyType) {
  return prisma.company.findFirst({
    where: { name: { equals: name, mode: 'insensitive' }, type },
  });
}

async function linkChain(parentId: string, childId: string) {
  await prisma.supplyChainLink.upsert({
    where: { parentId_childId: { parentId, childId } },
    create: { parentId, childId },
    update: {},
  });
}

async function main() {
  const factory = await findCompany(FACTORY_NAME, CompanyType.FACTORY);
  if (!factory) {
    throw new Error(`Pabrik "${FACTORY_NAME}" tidak ditemukan. Jalankan seed-multi-chain dulu.`);
  }

  let count = 0;
  for (const brand of BRANDS) {
    const distributor = await findCompany(
      brand.distributor.name,
      CompanyType.DISTRIBUTOR,
    );
    if (!distributor) {
      console.warn(`⊘ Distributor tidak ada: ${brand.distributor.name}`);
      continue;
    }
    await linkChain(factory.id, distributor.id);
    count++;

    for (const agent of brand.agents) {
      const agentCo = await findCompany(agent.name, CompanyType.AGENT);
      if (!agentCo) continue;
      await linkChain(distributor.id, agentCo.id);
      count++;

      for (const retail of agent.retails) {
        const retailCo = await findCompany(retail.name, CompanyType.RETAIL);
        if (!retailCo) continue;
        await linkChain(agentCo.id, retailCo.id);
        count++;
      }
    }
  }

  console.log(`✓ SupplyChainLink: ${count} relasi rantai tertutup disinkronkan.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
