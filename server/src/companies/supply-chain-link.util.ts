import { BadRequestException } from '@nestjs/common';
import { CompanyType } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

const DOWNSTREAM_TYPE: Partial<Record<CompanyType, CompanyType>> = {
  [CompanyType.FACTORY]: CompanyType.DISTRIBUTOR,
  [CompanyType.DISTRIBUTOR]: CompanyType.AGENT,
  [CompanyType.AGENT]: CompanyType.RETAIL,
};

export function getExpectedDownstreamType(
  parentType: CompanyType,
): CompanyType | null {
  return DOWNSTREAM_TYPE[parentType] ?? null;
}

export async function getDownstreamPartnerIds(
  prisma: PrismaService,
  parentCompanyId: string,
  childType: CompanyType,
): Promise<string[]> {
  const links = await prisma.supplyChainLink.findMany({
    where: {
      parentId: parentCompanyId,
      Child: { type: childType },
    },
    select: { childId: true },
  });
  return links.map((l) => l.childId);
}

export async function assertSupplyChainPartner(
  prisma: PrismaService,
  parentCompanyId: string,
  childCompanyId: string,
): Promise<void> {
  const link = await prisma.supplyChainLink.findUnique({
    where: {
      parentId_childId: {
        parentId: parentCompanyId,
        childId: childCompanyId,
      },
    },
  });

  if (!link) {
    throw new BadRequestException(
      'Perusahaan tujuan tidak terdaftar dalam rantai supply chain mitra Anda.',
    );
  }
}

export async function upsertSupplyChainLink(
  prisma: PrismaService,
  parentId: string,
  childId: string,
): Promise<void> {
  await prisma.supplyChainLink.upsert({
    where: {
      parentId_childId: { parentId, childId },
    },
    create: { parentId, childId },
    update: {},
  });
}

export async function validateSupplyChainLinkCreate(
  prisma: PrismaService,
  parentId: string,
  childId: string,
): Promise<void> {
  if (parentId === childId) {
    throw new BadRequestException(
      'Perusahaan induk dan mitra tidak boleh sama.',
    );
  }

  const [parent, child] = await Promise.all([
    prisma.company.findUnique({ where: { id: parentId } }),
    prisma.company.findUnique({ where: { id: childId } }),
  ]);

  if (!parent) {
    throw new BadRequestException('Perusahaan induk tidak ditemukan.');
  }
  if (!child) {
    throw new BadRequestException('Perusahaan mitra tidak ditemukan.');
  }

  const expected = getExpectedDownstreamType(parent.type);
  if (!expected) {
    throw new BadRequestException(
      `Tipe ${parent.type} tidak memiliki mitra downstream dalam rantai.`,
    );
  }
  if (child.type !== expected) {
    throw new BadRequestException(
      `Mitra harus bertipe ${expected}, bukan ${child.type}.`,
    );
  }
}
