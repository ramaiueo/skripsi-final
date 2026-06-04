/**
 * Seed: 1 pabrik → 3 distributor (Niko, Adadas, Pumo) → agent → banyak retail.
 * Jalankan: npm run seed:multi-chain
 */
import { PrismaClient, CompanyType, Role, SubRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

export const FACTORY_NAME = 'PT. Sepatu Kencana';
const DEFAULT_PASSWORD = process.env.SEED_PASSWORD || 'Chaintrack@123';

const prisma = new PrismaClient();

type RetailSeed = { name: string; emailSlug: string };
type AgentSeed = { name: string; emailSlug: string; retails: RetailSeed[] };
type BrandSeed = {
  key: string;
  distributor: { name: string; email: string };
  products: { name: string; description: string; price: number }[];
  agents: AgentSeed[];
};

export const BRANDS: BrandSeed[] = [
  {
    key: 'niko',
    distributor: {
      name: 'PT. Niko Nusantara',
      email: 'admin.distributor.niko@chaintrack.id',
    },
    products: [
      {
        name: 'Niko Air Zoom X1',
        description:
          'Sepatu lari ikonik dengan logo swoosh khas Niko. Upper mesh ringan, midsole foam responsif — lini performa Niko untuk distributor resmi.',
        price: 2_450_000,
      },
      {
        name: 'Niko Revolution Runner 7',
        description:
          'Running shoe daily trainer keluarga Niko. Stabil, breathable, cocok marathon pemula hingga menengah.',
        price: 1_890_000,
      },
      {
        name: 'Niko Court Legacy Low',
        description:
          'Sneaker lifestyle putih klasik ala court shoe Niko. Mudah dipadukan streetwear mall premium.',
        price: 1_650_000,
      },
      {
        name: 'Sandal Niko Kawa Slide',
        description:
          'Slide santai dengan logo khas Niko. Nyaman untuk post-workout dan hangout mall.',
        price: 890_000,
      },
    ],
    agents: [
      {
        name: 'Agensi Niko Jabodetabek',
        emailSlug: 'niko.agent.jabodetabek',
        retails: [
          { name: 'Sport Stasion Grand Indonesia', emailSlug: 'sportstasion-gi' },
          { name: 'JD Spotrs Senayan Park', emailSlug: 'jdspotrs-senayan' },
          { name: 'Sneaker Booth Kelapa Gading', emailSlug: 'sneakerbooth-kg' },
          { name: 'Mall Sepatu Citra Fantasi', emailSlug: 'citra-fantasi-mall' },
        ],
      },
      {
        name: 'Agensi Niko Jawa Barat',
        emailSlug: 'niko.agent.jabar',
        retails: [
          { name: 'Sport Stasion Paris Van Java', emailSlug: 'sportstasion-pvj' },
          { name: 'JD Spotrs Bandung Electronic', emailSlug: 'jdspotrs-bec' },
          { name: 'Kick Avenue Outlet Bandung', emailSlug: 'kickavenue-bdg' },
          { name: 'Atmos Sneaker Gallery Braga', emailSlug: 'atmos-braga' },
        ],
      },
      {
        name: 'Agensi Niko Jawa Timur',
        emailSlug: 'niko.agent.jatim',
        retails: [
          { name: 'Sport Stasion Tunjungan Plaza', emailSlug: 'sportstasion-tp' },
          { name: 'JD Spotrs Pakuwon Mall', emailSlug: 'jdspotrs-pakuwon' },
          { name: 'Court Culture Surabaya', emailSlug: 'courtculture-sby' },
          { name: 'Tokopedi Sneaker Official Store', emailSlug: 'tokopedi-sneaker' },
        ],
      },
    ],
  },
  {
    key: 'adadas',
    distributor: {
      name: 'PT. Adadas Indonesia',
      email: 'admin.distributor.adadas@chaintrack.id',
    },
    products: [
      {
        name: 'Adadas UltraBoost 23',
        description:
          'Knit upper dengan tiga garis ikonik khas Adadas. Boost-style midsole untuk lari dan lifestyle urban.',
        price: 2_750_000,
      },
      {
        name: 'Adadas Samba Street Classic',
        description:
          'Sneaker low-profile legendaris ala Samba klasik. Favorit toko dept & sneaker consignment mall.',
        price: 1_980_000,
      },
      {
        name: 'Adadas Terrex Trail GTX',
        description:
          'Sepatu hiking outdoor dengan grip agresif. Lini Adadas untuk distributor alam & adventure.',
        price: 3_200_000,
      },
      {
        name: 'Sandal Adadas Adilette Aqua',
        description:
          'Sandal shower slide tiga garis. Best seller marketplace olahraga.',
        price: 750_000,
      },
    ],
    agents: [
      {
        name: 'Agensi Adadas Greater Jakarta',
        emailSlug: 'adadas.agent.jakarta',
        retails: [
          { name: 'Dékathlon Mall Kelapa Gading', emailSlug: 'dekathlon-kg' },
          { name: 'Sentro Sneaker Hall Pondok Indah', emailSlug: 'sentro-pim' },
          { name: 'MAP Emporium Sneaker Wing', emailSlug: 'map-emporium' },
          { name: 'Shopii Athletic Mall Official', emailSlug: 'shopii-athletic' },
        ],
      },
      {
        name: 'Agensi Adadas Sumatra',
        emailSlug: 'adadas.agent.sumatra',
        retails: [
          { name: 'Sport Stasion Centre Point Medan', emailSlug: 'sportstasion-medan' },
          { name: 'Halofirst Footwear Hub Medan', emailSlug: 'halofirst-medan' },
          { name: 'Lazadu Sport Zone Medan Fair', emailSlug: 'lazadu-medan' },
          { name: 'Sneaker Plaza Medan', emailSlug: 'sneakerplaza-medan' },
        ],
      },
      {
        name: 'Agensi Adadas Bali & Nusa',
        emailSlug: 'adadas.agent.bali',
        retails: [
          { name: 'Beach Walk Sneaker Studio', emailSlug: 'beachwalk-bali' },
          { name: 'Discovery Mall Athletic Corner', emailSlug: 'discovery-bali' },
          { name: 'Level 21 Sneaker Hub', emailSlug: 'level21-bali' },
          { name: 'JD Spotrs Beachwalk Kuta', emailSlug: 'jdspotrs-kuta' },
        ],
      },
    ],
  },
  {
    key: 'pumo',
    distributor: {
      name: 'PT. Pumo Sport Indonesia',
      email: 'admin.distributor.pumo@chaintrack.id',
    },
    products: [
      {
        name: 'Pumo Velocity Nitro 3',
        description:
          'Running shoe dengan logo kucing khas Pumo. Nitro foam ringan untuk distributor performa.',
        price: 2_290_000,
      },
      {
        name: 'Pumo RS-X Retro Mix',
        description:
          'Chunky sneaker retro 90s ala RS-X. Target anak muda mall & marketplace hype.',
        price: 1_720_000,
      },
      {
        name: 'Pumo Softride Premier Comfort',
        description:
          'Walking shoe empuk daily wear. Lini comfort Pumo untuk retail lifestyle.',
        price: 1_450_000,
      },
      {
        name: 'Sandal Pumo Cool Cat Slide',
        description:
          'Slide premium logo kucing Pumo. Cocok indoor/outdoor santai.',
        price: 820_000,
      },
    ],
    agents: [
      {
        name: 'Agensi Pumo Jabodetabek',
        emailSlug: 'pumo.agent.jabodetabek',
        retails: [
          { name: 'Sport Stasion Kota Kasablanka', emailSlug: 'sportstasion-kokas' },
          { name: 'JD Spotrs Central Park', emailSlug: 'jdspotrs-cp' },
          { name: 'Kick Avenue Grand Indonesia', emailSlug: 'kickavenue-gi' },
          { name: 'Athlet House Mall of Indonesia', emailSlug: 'athlethouse-moi' },
        ],
      },
      {
        name: 'Agensi Pumo Yogyakarta & Solo',
        emailSlug: 'pumo.agent.jogja',
        retails: [
          { name: 'Sport Stasion Jogja City Mall', emailSlug: 'sportstasion-jcm' },
          { name: 'Solo Sneaker Heritage Store', emailSlug: 'solo-heritage' },
          { name: 'Malioboro Street Athletic', emailSlug: 'malioboro-athletic' },
          { name: 'Gramedia Sneaker Corner Jogja', emailSlug: 'gramedia-sneaker-jogja' },
        ],
      },
      {
        name: 'Agensi Pumo Kalimantan',
        emailSlug: 'pumo.agent.kaltim',
        retails: [
          { name: 'Sport Stasion Balikpapan Botani', emailSlug: 'sportstasion-bpn' },
          { name: 'Samarinda Sneaker Town', emailSlug: 'samarinda-sneaker' },
          { name: 'Banjarmasin Mall Athletic Zone', emailSlug: 'banjar-athletic' },
          { name: 'Pontianak Street Kicks Hub', emailSlug: 'pontianak-kicks' },
        ],
      },
    ],
  },
];

function categoryForProduct(name: string): 'SHOES' | 'SANDALS' {
  return /sandal/i.test(name) ? 'SANDALS' : 'SHOES';
}

async function linkChain(parentId: string, childId: string) {
  await prisma.supplyChainLink.upsert({
    where: {
      parentId_childId: { parentId, childId },
    },
    create: { parentId, childId },
    update: {},
  });
}

async function upsertCompany(name: string, type: CompanyType) {
  const existing = await prisma.company.findFirst({
    where: { name: { equals: name, mode: 'insensitive' }, type },
  });
  if (existing) return existing;
  return prisma.company.create({ data: { name, type } });
}

async function upsertUser(
  email: string,
  name: string,
  role: Role,
  companyId: string,
  passwordHash: string,
) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return prisma.user.update({
      where: { id: existing.id },
      data: { name, role, companyId, password: passwordHash, subRole: SubRole.ADMIN },
    });
  }
  return prisma.user.create({
    data: {
      email,
      name,
      role,
      companyId,
      password: passwordHash,
      subRole: SubRole.ADMIN,
    },
  });
}

async function ensureCategories() {
  for (const cat of [
    { name: 'SHOES', label: 'Sepatu' },
    { name: 'SANDALS', label: 'Sandal' },
  ]) {
    await prisma.category.upsert({
      where: { name: cat.name },
      create: cat,
      update: { label: cat.label },
    });
  }
}

async function main() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  await ensureCategories();

  const factory = await upsertCompany(FACTORY_NAME, CompanyType.FACTORY);
  console.log(`\n🏭 Pabrik: ${factory.name} (${factory.id})\n`);

  await upsertUser(
    'sepatukencana@gmail.com',
    'Admin Pabrik Sepatu Kencana',
    Role.FACTORY,
    factory.id,
    passwordHash,
  );

  const templateImage =
    (await prisma.product.findFirst({
      where: { companyId: factory.id },
      orderBy: { id: 'asc' },
    }))?.image ??
    ([
      {
        path: 'uploads/image/placeholder-product.png',
        size: 0,
        filename: 'placeholder.png',
        mimetype: 'image/png',
      },
    ] as object);

  const loginRows: { role: string; email: string; company: string }[] = [
    {
      role: 'FACTORY',
      email: 'sepatukencana@gmail.com',
      company: factory.name,
    },
  ];

  for (const brand of BRANDS) {
    console.log(`\n━━━ Brand: ${brand.key.toUpperCase()} ━━━`);

    const distributor = await upsertCompany(
      brand.distributor.name,
      CompanyType.DISTRIBUTOR,
    );
    await upsertUser(
      brand.distributor.email,
      `Admin ${brand.distributor.name}`,
      Role.DISTRIBUTOR,
      distributor.id,
      passwordHash,
    );
    loginRows.push({
      role: 'DISTRIBUTOR',
      email: brand.distributor.email,
      company: distributor.name,
    });
    await linkChain(factory.id, distributor.id);

    for (const product of brand.products) {
      const exists = await prisma.product.findFirst({
        where: {
          companyId: factory.id,
          name: { equals: product.name, mode: 'insensitive' },
        },
      });
      if (exists) {
        console.log(`  ⊘ Produk sudah ada: ${product.name}`);
        continue;
      }
      const cat = await prisma.category.findFirst({
        where: { name: categoryForProduct(product.name) },
      });
      await prisma.product.create({
        data: {
          name: product.name,
          description: product.description,
          price: product.price,
          companyId: factory.id,
          category: [cat!.name],
          image: templateImage,
        },
      });
      console.log(`  ✓ Produk: ${product.name}`);
    }

    for (const agent of brand.agents) {
      const agentCompany = await upsertCompany(agent.name, CompanyType.AGENT);
      const agentEmail = `${agent.emailSlug}@chaintrack.id`;
      await upsertUser(
        agentEmail,
        `Admin ${agent.name}`,
        Role.AGENT,
        agentCompany.id,
        passwordHash,
      );
      loginRows.push({
        role: 'AGENT',
        email: agentEmail,
        company: agentCompany.name,
      });
      console.log(`  📦 Agent: ${agent.name}`);
      await linkChain(distributor.id, agentCompany.id);

      for (const retail of agent.retails) {
        const retailCompany = await upsertCompany(retail.name, CompanyType.RETAIL);
        const retailEmail = `${brand.key}.retail.${retail.emailSlug}@chaintrack.id`;
        await upsertUser(
          retailEmail,
          `Admin ${retail.name}`,
          Role.RETAIL,
          retailCompany.id,
          passwordHash,
        );
        loginRows.push({
          role: 'RETAIL',
          email: retailEmail,
          company: retailCompany.name,
        });
        console.log(`      🏪 ${retail.name}`);
        await linkChain(agentCompany.id, retailCompany.id);
      }
    }
  }

  const counts = {
    distributor: await prisma.company.count({
      where: { type: CompanyType.DISTRIBUTOR },
    }),
    agent: await prisma.company.count({ where: { type: CompanyType.AGENT } }),
    retail: await prisma.company.count({ where: { type: CompanyType.RETAIL } }),
    product: await prisma.product.count({ where: { companyId: factory.id } }),
    user: await prisma.user.count(),
  };

  console.log('\n════════════════════════════════════════');
  console.log('Ringkasan database');
  console.log(`  Distributor : ${counts.distributor}`);
  console.log(`  Agent       : ${counts.agent}`);
  console.log(`  Retail      : ${counts.retail}`);
  console.log(`  Produk      : ${counts.product} (semua di ${FACTORY_NAME})`);
  console.log(`  Total user  : ${counts.user}`);
  console.log(`\nPassword semua akun baru: ${DEFAULT_PASSWORD}`);
  console.log('\n--- Contoh login (semua password sama) ---');
  loginRows.forEach((r) => {
    console.log(`[${r.role.padEnd(12)}] ${r.email}`);
    console.log(`               → ${r.company}`);
  });
  console.log('\n💡 Buat invoice dari pabrik ke distributor sesuai brand,');
  console.log('   lalu teruskan label ke agent & retail lewat alur scan biasa.');
}

if (require.main === module) {
  main()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
      console.error('Seed gagal:', e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
