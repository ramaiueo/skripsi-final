/**
 * One-time fix: labels rejected but last tracking still at agent/distributor/factory.
 * Run: node scripts/fix-rejected-return-labels.js
 */
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const rejected = await p.returnRequest.findMany({
    where: { status: 'REJECTED' },
    include: {
      Label: {
        include: {
          Product: { select: { name: true } },
          trackings: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
      },
    },
  });

  let fixed = 0;
  for (const r of rejected) {
    const last = r.Label.trackings[0];
    if (!last || last.companyId === r.companyId) continue;

    await p.tracking.create({
      data: {
        userId: r.initiatedBy,
        companyType: 'RETAIL',
        title: `Barang Kembali di Retail - ${r.Label.Product.name}`,
        description:
          'Perbaikan data: return ditolak, barang dikembalikan ke inventori retail.',
        status: 'RETURN_REJECTED',
        labelId: r.labelId,
        companyId: r.companyId,
      },
    });

    if (r.Label.status === 'RETURNED') {
      await p.label.update({
        where: { id: r.labelId },
        data: { status: r.previousLabelStatus ?? 'ARRIVED_AT_RETAIL' },
      });
    }

    console.log('Fixed:', r.labelId);
    fixed++;
  }

  console.log(`Done. Fixed ${fixed} label(s).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => p.$disconnect());
