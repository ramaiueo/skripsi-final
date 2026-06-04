/**
 * Hapus kata "parodi" dari nama & deskripsi produk di database.
 * Jalankan: npm run fix:remove-parodi
 */
import { PrismaClient } from '@prisma/client';

const RENAMES: { from: string; to: string }[] = [
  { from: 'Niko Air Zoom Parodi X1', to: 'Niko Air Zoom X1' },
  { from: 'Adadas UltraBoost Parodi 23', to: 'Adadas UltraBoost 23' },
  { from: 'Adadas Terrex Trail GTX Parodi', to: 'Adadas Terrex Trail GTX' },
  { from: 'Pumo Velocity Nitro Parodi 3', to: 'Pumo Velocity Nitro 3' },
];

const DESCRIPTION_REPLACEMENTS: [RegExp, string][] = [
  [/logo swoosh parodi/gi, 'logo swoosh khas Niko'],
  [/logo parodi Niko/gi, 'logo khas Niko'],
  [/tiga garis parodi ikonik/gi, 'tiga garis ikonik khas'],
  [/ala Samba parodi/gi, 'ala Samba klasik'],
  [/logo kucing parodi Pumo/gi, 'logo kucing khas Pumo'],
  [/ala RS-X parodi/gi, 'ala RS-X retro'],
  [/\bparodi\b/gi, ''],
];

function cleanDescription(text: string): string {
  let out = text;
  for (const [pattern, replacement] of DESCRIPTION_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\s{2,}/g, ' ').replace(/ — —/g, ' —').trim();
}

const prisma = new PrismaClient();

async function main() {
  for (const { from, to } of RENAMES) {
    const p = await prisma.product.findFirst({
      where: { name: { equals: from, mode: 'insensitive' } },
    });
    if (!p) {
      console.warn(`⊘ Tidak ditemukan: ${from}`);
      continue;
    }
    await prisma.product.update({
      where: { id: p.id },
      data: {
        name: to,
        description: cleanDescription(p.description),
      },
    });
    console.log(`✓ Rename: ${from} → ${to}`);
  }

  const all = await prisma.product.findMany();
  let descCount = 0;
  for (const p of all) {
    if (!/parodi/i.test(p.name) && !/parodi/i.test(p.description)) continue;
    const name = p.name.replace(/\bparodi\b/gi, '').replace(/\s+/g, ' ').trim();
    const description = cleanDescription(
      p.description.replace(/\bparodi\b/gi, ''),
    );
    await prisma.product.update({
      where: { id: p.id },
      data: { name, description },
    });
    console.log(`✓ Bersihkan: ${p.name} → ${name}`);
    descCount++;
  }

  const retail = await prisma.company.findFirst({
    where: { name: { equals: 'Level 21 Sneaker Parodi', mode: 'insensitive' } },
  });
  if (retail) {
    await prisma.company.update({
      where: { id: retail.id },
      data: { name: 'Level 21 Sneaker Hub' },
    });
    console.log('✓ Retail: Level 21 Sneaker Parodi → Level 21 Sneaker Hub');
  }

  console.log('\nSelesai.');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
