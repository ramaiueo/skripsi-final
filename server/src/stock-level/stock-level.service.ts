import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  LabelStatus,
  Prisma,
  ReturnReason,
  ReturnStatus,
  Role,
} from '@prisma/client';

const RETURN_REASON_LABELS: Record<ReturnReason, string> = {
  DAMAGED: 'rusak',
  EXPIRED: 'kadaluarsa',
  WRONG_PRODUCT: 'salah produk',
  OTHER: 'lainnya',
};

type ProductStockBreakdown = {
  ready: number;
  inReturnTransit: number;
  returnCompletedAtFactory: number;
};
import { PrismaService } from 'src/prisma/prisma.service';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import { handlePrismaError } from 'src/common/utils/prisma-exception.util';
import { plainToInstance } from 'class-transformer';
import { SetMinimumStockDto } from './dto/request/set-minimum.dto';
import {
  GetAllStockLevelResponseDto,
  GetStockHistoryResponseDto,
  StockHistoryItemDto,
  StockLevelItemDto,
} from './dto/response/stock-level-response.dto';
import { resolveStockStatus } from './stock-status.util';

type TxClient = Prisma.TransactionClient;

@Injectable()
export class StockLevelService {
  constructor(private readonly prisma: PrismaService) {}

  private mapStockLevel(
    row: {
      id: string;
      companyId: string;
      productId: number;
      quantity: number;
      minimumStock: number;
      maximumStock: number | null;
      updatedAt: Date;
      Product?: { name: string };
      Company?: { name: string };
    },
  ): StockLevelItemDto {
    return plainToInstance(StockLevelItemDto, {
      ...row,
      productName: row.Product?.name,
      companyName: row.Company?.name,
      status: resolveStockStatus(
        row.quantity,
        row.minimumStock,
        row.maximumStock,
      ),
      Product: undefined,
      Company: undefined,
    });
  }

  private async upsertAndAdjust(
    tx: TxClient,
    params: {
      companyId: string;
      productId: number;
      changeAmount: number;
      reason: string;
      labelId?: string;
      trackingId?: string;
    },
  ) {
    const { companyId, productId, changeAmount, reason, labelId, trackingId } =
      params;

    const insufficientStockMessage = `Stok tidak cukup untuk produk ${productId} di perusahaan ${companyId}`;

    if (changeAmount < 0) {
      const existing = await tx.stockLevel.findUnique({
        where: { companyId_productId: { companyId, productId } },
      });
      if ((existing?.quantity ?? 0) + changeAmount < 0) {
        throw new BadRequestException(insufficientStockMessage);
      }
    }

    const stockLevel = await tx.stockLevel.upsert({
      where: { companyId_productId: { companyId, productId } },
      create: { companyId, productId, quantity: changeAmount },
      update: { quantity: { increment: changeAmount } },
    });

    if (stockLevel.quantity < 0) {
      throw new BadRequestException(insufficientStockMessage);
    }

    await tx.stockHistory.create({
      data: {
        stockLevelId: stockLevel.id,
        companyId,
        productId,
        changeAmount,
        quantityAfter: stockLevel.quantity,
        reason,
        labelId,
        trackingId,
      },
    });

    return stockLevel;
  }

  async incrementOnLabelGeneration(
    tx: TxClient,
    params: {
      companyId: string;
      productId: number;
      amount: number;
      invoiceId: string;
    },
  ) {
    if (params.amount <= 0) return;

    await this.upsertAndAdjust(tx, {
      companyId: params.companyId,
      productId: params.productId,
      changeAmount: params.amount,
      reason: `Generate label/QR (${params.invoiceId})`,
    });
  }

  /**
   * Invoice/label lama kadang dibuat sebelum stok pabrik disinkronkan.
   * Pastikan stok pabrik cukup sebelum transfer ke distributor.
   */
  async ensureFactoryStockForInvoiceAccept(
    tx: TxClient,
    factoryCompanyId: string,
    productId: number,
    labelCount: number,
  ) {
    if (labelCount <= 0) return;

    const existing = await tx.stockLevel.findUnique({
      where: {
        companyId_productId: { companyId: factoryCompanyId, productId },
      },
    });
    const current = existing?.quantity ?? 0;
    if (current >= labelCount) return;

    await this.upsertAndAdjust(tx, {
      companyId: factoryCompanyId,
      productId,
      changeAmount: labelCount - current,
      reason: 'Penyesuaian stok pabrik sebelum diterima distributor',
    });
  }

  async transferOnLabelMove(
    tx: TxClient,
    params: {
      fromCompanyId: string;
      toCompanyId: string;
      productId: number;
      labelId: string;
      trackingId?: string;
      reason: string;
    },
  ) {
    if (params.fromCompanyId === params.toCompanyId) return;

    await this.upsertAndAdjust(tx, {
      companyId: params.fromCompanyId,
      productId: params.productId,
      changeAmount: -1,
      reason: `${params.reason} (keluar)`,
      labelId: params.labelId,
      trackingId: params.trackingId,
    });

    await this.upsertAndAdjust(tx, {
      companyId: params.toCompanyId,
      productId: params.productId,
      changeAmount: 1,
      reason: `${params.reason} (masuk)`,
      labelId: params.labelId,
      trackingId: params.trackingId,
    });
  }

  async applyReturnInitiated(
    tx: TxClient,
    params: {
      companyId: string;
      productId: number;
      labelId: string;
      returnReason: ReturnReason;
    },
  ) {
    await this.upsertAndAdjust(tx, {
      companyId: params.companyId,
      productId: params.productId,
      changeAmount: -1,
      reason: `Laporan return (${RETURN_REASON_LABELS[params.returnReason]}) — stok retail berkurang, barang dikirim ke agent · ${params.labelId}`,
      labelId: params.labelId,
    });
  }

  async applyReturnRejected(
    tx: TxClient,
    params: {
      companyId: string;
      productId: number;
      labelId: string;
      rejectedByRole: Role;
      notes: string;
    },
  ) {
    await this.upsertAndAdjust(tx, {
      companyId: params.companyId,
      productId: params.productId,
      changeAmount: 1,
      reason: `Return ditolak oleh ${params.rejectedByRole} — barang kembali ke inventori retail · ${params.labelId}. Catatan: ${params.notes}`,
      labelId: params.labelId,
    });
  }

  async applyReturnCompleted(
    tx: TxClient,
    params: {
      factoryCompanyId: string;
      productId: number;
      labelId: string;
      returnReason: ReturnReason;
    },
  ) {
    await this.upsertAndAdjust(tx, {
      companyId: params.factoryCompanyId,
      productId: params.productId,
      changeAmount: 1,
      reason: `Return selesai diterima pabrik (${RETURN_REASON_LABELS[params.returnReason]}) — barang defect masuk stok pabrik · ${params.labelId}`,
      labelId: params.labelId,
    });
  }

  async applyReplacementIssued(
    tx: TxClient,
    params: {
      factoryCompanyId: string;
      productId: number;
      replacementLabelId: string;
      returnRequestId: string;
    },
  ) {
    await this.upsertAndAdjust(tx, {
      companyId: params.factoryCompanyId,
      productId: params.productId,
      changeAmount: -1,
      reason: `Label pengganti diterbitkan untuk return ${params.returnRequestId} — unit siap distribusi · ${params.replacementLabelId}`,
      labelId: params.replacementLabelId,
    });
  }

  private buildSyncReason(
    previousQty: number,
    targetQty: number,
    breakdown: ProductStockBreakdown,
  ): string {
    const detailParts: string[] = [];
    if (breakdown.ready > 0) {
      detailParts.push(`${breakdown.ready} label siap dijual`);
    }
    if (breakdown.inReturnTransit > 0) {
      detailParts.push(
        `${breakdown.inReturnTransit} label sedang proses return (tidak dihitung stok jual)`,
      );
    }
    if (breakdown.returnCompletedAtFactory > 0) {
      detailParts.push(
        `${breakdown.returnCompletedAtFactory} label return selesai di pabrik`,
      );
    }

    const delta = targetQty - previousQty;
    let deltaText: string;
    if (delta > 0) {
      deltaText = `Penyesuaian: stok bertambah ${delta} pcs (${previousQty} → ${targetQty})`;
    } else if (delta < 0) {
      deltaText = `Penyesuaian: stok berkurang ${Math.abs(delta)} pcs (${previousQty} → ${targetQty})`;
    } else {
      deltaText = `Penyesuaian: stok tetap ${targetQty} pcs (selaras dengan label/QR)`;
    }

    const summary =
      detailParts.length > 0
        ? detailParts.join('; ')
        : 'Tidak ada label aktif dihitung untuk produk ini';

    return `Sinkronisasi stok dari label/QR — ${summary}. ${deltaText}.`;
  }

  async decrementOnPurchase(
    tx: TxClient,
    params: {
      companyId: string;
      productId: number;
      labelId: string;
      trackingId?: string;
    },
  ) {
    await this.upsertAndAdjust(tx, {
      companyId: params.companyId,
      productId: params.productId,
      changeAmount: -1,
      reason: 'Penjualan ke konsumen',
      labelId: params.labelId,
      trackingId: params.trackingId,
    });
  }

  async resolveTransferCompanies(
    tx: TxClient,
    labelId: string,
    newStatus: LabelStatus,
    receiverCompanyId: string,
  ): Promise<{ fromCompanyId: string; toCompanyId: string } | null> {
    const label = await tx.label.findUnique({
      where: { id: labelId },
      include: {
        Product: { select: { companyId: true } },
        Invoice: { select: { companyId: true } },
        trackings: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { companyId: true },
        },
      },
    });

    if (!label) return null;

    const lastHolder =
      label.trackings[0]?.companyId ??
      label.Invoice.companyId ??
      label.Product.companyId;

    if (
      newStatus === LabelStatus.DISTRIBUTOR_ACCEPTED ||
      newStatus === LabelStatus.WAITING_AGENT
    ) {
      return {
        fromCompanyId: label.Product.companyId,
        toCompanyId: receiverCompanyId,
      };
    }

    if (
      newStatus === LabelStatus.AGENT_ACCEPTED ||
      newStatus === LabelStatus.WAITING_RETAIL
    ) {
      return {
        fromCompanyId: lastHolder,
        toCompanyId: receiverCompanyId,
      };
    }

    if (
      newStatus === LabelStatus.RETAIL_ACCEPTED ||
      newStatus === LabelStatus.ARRIVED_AT_RETAIL
    ) {
      return {
        fromCompanyId: lastHolder,
        toCompanyId: receiverCompanyId,
      };
    }

    return null;
  }

  async applyStockForTrackingStatus(
    tx: TxClient,
    params: {
      labelId: string;
      newStatus: LabelStatus;
      receiverCompanyId: string;
      trackingId?: string;
    },
  ) {
    const label = await tx.label.findUnique({
      where: { id: params.labelId },
      select: { productId: true },
    });
    if (!label) return;

    if (params.newStatus === LabelStatus.PURCHASED_BY_CUSTOMER) {
      const labelDetail = await tx.label.findUnique({
        where: { id: params.labelId },
        include: {
          Invoice: { select: { companyId: true } },
          trackings: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { companyId: true },
          },
        },
      });

      const holderCompanyId =
        labelDetail?.trackings[0]?.companyId ??
        labelDetail?.Invoice.companyId ??
        params.receiverCompanyId;

      await this.decrementOnPurchase(tx, {
        companyId: holderCompanyId,
        productId: label.productId,
        labelId: params.labelId,
        trackingId: params.trackingId,
      });
      return;
    }

    const transfer = await this.resolveTransferCompanies(
      tx,
      params.labelId,
      params.newStatus,
      params.receiverCompanyId,
    );

    if (!transfer) return;

    const transferStatuses: LabelStatus[] = [
      LabelStatus.DISTRIBUTOR_ACCEPTED,
      LabelStatus.AGENT_ACCEPTED,
      LabelStatus.RETAIL_ACCEPTED,
    ];

    if (!transferStatuses.includes(params.newStatus)) return;

    await this.transferOnLabelMove(tx, {
      fromCompanyId: transfer.fromCompanyId,
      toCompanyId: transfer.toCompanyId,
      productId: label.productId,
      labelId: params.labelId,
      trackingId: params.trackingId,
      reason: `Perpindahan stok (${params.newStatus})`,
    });
  }

  async findAll(
    user: UserRequest,
    productId?: number,
  ): Promise<GetAllStockLevelResponseDto> {
    try {
      const where: Prisma.StockLevelWhereInput = {
        productId: productId ?? undefined,
        companyId:
          user.role === Role.SUPERADMIN ? undefined : user.companyId,
      };

      const rows = await this.prisma.stockLevel.findMany({
        where,
        include: {
          Product: { select: { name: true } },
          Company: { select: { name: true } },
        },
        orderBy: [{ companyId: 'asc' }, { productId: 'asc' }],
      });

      return plainToInstance(GetAllStockLevelResponseDto, {
        data: rows.map((row) => this.mapStockLevel(row)),
      });
    } catch (err) {
      handlePrismaError(err, 'StockLevel');
    }
  }

  async findByCompany(
    companyId: string,
    user: UserRequest,
    productId?: number,
  ): Promise<GetAllStockLevelResponseDto> {
    try {
      if (user.role !== Role.SUPERADMIN && user.companyId !== companyId) {
        throw new UnauthorizedException(
          'Anda tidak memiliki akses ke stok perusahaan ini',
        );
      }

      const rows = await this.prisma.stockLevel.findMany({
        where: {
          companyId,
          productId: productId ?? undefined,
        },
        include: {
          Product: { select: { name: true } },
          Company: { select: { name: true } },
        },
        orderBy: { productId: 'asc' },
      });

      return plainToInstance(GetAllStockLevelResponseDto, {
        data: rows.map((row) => this.mapStockLevel(row)),
      });
    } catch (err) {
      handlePrismaError(err, 'StockLevel', companyId);
    }
  }

  async findHistoryByCompany(
    companyId: string,
    user: UserRequest,
    productId?: number,
  ): Promise<GetStockHistoryResponseDto> {
    try {
      if (user.role !== Role.SUPERADMIN && user.companyId !== companyId) {
        throw new UnauthorizedException(
          'Anda tidak memiliki akses ke riwayat stok perusahaan ini',
        );
      }

      const rows = await this.prisma.stockHistory.findMany({
        where: {
          companyId,
          productId: productId ?? undefined,
        },
        include: {
          Product: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 200,
      });

      return plainToInstance(GetStockHistoryResponseDto, {
        data: rows.map((row) =>
          plainToInstance(StockHistoryItemDto, {
            ...row,
            productName: row.Product?.name,
            Product: undefined,
          }),
        ),
      });
    } catch (err) {
      handlePrismaError(err, 'StockHistory', companyId);
    }
  }

  private resolveLabelHolderCompany(label: {
    Product: { companyId: string };
    Invoice: { companyId: string };
    trackings: { companyId: string | null }[];
  }): string {
    return (
      label.trackings[0]?.companyId ??
      label.Invoice.companyId ??
      label.Product.companyId
    );
  }

  private async loadReturnMaps() {
    const returns = await this.prisma.returnRequest.findMany({
      select: {
        labelId: true,
        status: true,
        reason: true,
      },
    });
    const activeByLabel = new Map<string, { status: ReturnStatus; reason: ReturnReason }>();
    const completedByLabel = new Set<string>();
    for (const r of returns) {
      if (r.status === ReturnStatus.COMPLETED) {
        completedByLabel.add(r.labelId);
      } else if (r.status !== ReturnStatus.REJECTED) {
        activeByLabel.set(r.labelId, {
          status: r.status,
          reason: r.reason,
        });
      }
    }
    return { activeByLabel, completedByLabel };
  }

  private categorizeLabelForStock(
    label: {
      id: string;
      status: LabelStatus;
      productId: number;
    },
    holderCompanyId: string,
    productCompanyId: string,
    activeByLabel: Map<string, { status: ReturnStatus; reason: ReturnReason }>,
    completedByLabel: Set<string>,
  ): { countInStock: boolean; breakdown: ProductStockBreakdown } {
    const breakdown: ProductStockBreakdown = {
      ready: 0,
      inReturnTransit: 0,
      returnCompletedAtFactory: 0,
    };

    const activeReturn = activeByLabel.get(label.id);

    if (activeReturn) {
      breakdown.inReturnTransit = 1;
      return { countInStock: false, breakdown };
    }

    if (
      label.status === LabelStatus.RETURNED &&
      completedByLabel.has(label.id) &&
      holderCompanyId === productCompanyId
    ) {
      breakdown.returnCompletedAtFactory = 1;
      return { countInStock: true, breakdown };
    }

    if (label.status === LabelStatus.RETURNED) {
      breakdown.inReturnTransit = 1;
      return { countInStock: false, breakdown };
    }

    breakdown.ready = 1;
    return { countInStock: true, breakdown };
  }

  private async countLabelsByCompanyProduct(
    filterCompanyId?: string,
  ): Promise<{
    counts: Map<string, Map<number, number>>;
    breakdowns: Map<string, Map<number, ProductStockBreakdown>>;
  }> {
    const labels = await this.prisma.label.findMany({
      where: {
        status: { not: LabelStatus.PURCHASED_BY_CUSTOMER },
      },
      include: {
        Product: { select: { companyId: true } },
        Invoice: { select: { companyId: true } },
        trackings: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { companyId: true },
        },
      },
    });

    const { activeByLabel, completedByLabel } = await this.loadReturnMaps();
    const counts = new Map<string, Map<number, number>>();
    const breakdowns = new Map<string, Map<number, ProductStockBreakdown>>();

    const emptyBreakdown = (): ProductStockBreakdown => ({
      ready: 0,
      inReturnTransit: 0,
      returnCompletedAtFactory: 0,
    });

    const mergeBreakdown = (
      target: ProductStockBreakdown,
      source: ProductStockBreakdown,
    ) => {
      target.ready += source.ready;
      target.inReturnTransit += source.inReturnTransit;
      target.returnCompletedAtFactory += source.returnCompletedAtFactory;
    };

    for (const label of labels) {
      const holderCompanyId = this.resolveLabelHolderCompany(label);
      if (filterCompanyId && holderCompanyId !== filterCompanyId) continue;

      const { countInStock, breakdown } = this.categorizeLabelForStock(
        label,
        holderCompanyId,
        label.Product.companyId,
        activeByLabel,
        completedByLabel,
      );

      if (!breakdowns.has(holderCompanyId)) {
        breakdowns.set(holderCompanyId, new Map());
      }
      const productBreakdown = breakdowns.get(holderCompanyId)!;
      const existing =
        productBreakdown.get(label.productId) ?? emptyBreakdown();
      mergeBreakdown(existing, breakdown);
      productBreakdown.set(label.productId, existing);

      if (!countInStock) continue;

      if (!counts.has(holderCompanyId)) {
        counts.set(holderCompanyId, new Map());
      }
      const productMap = counts.get(holderCompanyId)!;
      productMap.set(
        label.productId,
        (productMap.get(label.productId) ?? 0) + 1,
      );
    }

    return { counts, breakdowns };
  }

  async syncFromLabels(user: UserRequest, companyId?: string) {
    try {
      const targetCompanyId =
        user.role === Role.SUPERADMIN
          ? companyId ?? user.companyId
          : user.companyId;

      if (!targetCompanyId) {
        throw new BadRequestException('companyId diperlukan');
      }

      if (
        user.role !== Role.SUPERADMIN &&
        user.companyId !== targetCompanyId
      ) {
        throw new UnauthorizedException(
          'Anda hanya dapat sinkronisasi stok perusahaan sendiri',
        );
      }

      const { counts, breakdowns } =
        await this.countLabelsByCompanyProduct(targetCompanyId);
      const productCounts =
        counts.get(targetCompanyId) ?? new Map<number, number>();
      const productBreakdowns =
        breakdowns.get(targetCompanyId) ?? new Map<number, ProductStockBreakdown>();

      const result = await this.prisma.$transaction(async (tx) => {
        const existingLevels = await tx.stockLevel.findMany({
          where: { companyId: targetCompanyId },
        });

        const touchedProductIds = new Set<number>([
          ...productCounts.keys(),
          ...existingLevels.map((row) => row.productId),
        ]);

        let productsUpdated = 0;
        let totalLabelsCounted = 0;
        for (const qty of productCounts.values()) {
          totalLabelsCounted += qty;
        }

        for (const productId of touchedProductIds) {
          const targetQty = productCounts.get(productId) ?? 0;

          const existing = existingLevels.find(
            (row) => row.productId === productId,
          );
          const previousQty = existing?.quantity ?? 0;

          if (previousQty === targetQty && existing) continue;

          const stockLevel = existing
            ? await tx.stockLevel.update({
                where: { id: existing.id },
                data: { quantity: targetQty },
              })
            : await tx.stockLevel.create({
                data: {
                  companyId: targetCompanyId,
                  productId,
                  quantity: targetQty,
                },
              });

          const breakdown = productBreakdowns.get(productId) ?? {
            ready: targetQty,
            inReturnTransit: 0,
            returnCompletedAtFactory: 0,
          };

          await tx.stockHistory.create({
            data: {
              stockLevelId: stockLevel.id,
              companyId: targetCompanyId,
              productId,
              changeAmount: targetQty - previousQty,
              quantityAfter: targetQty,
              reason: this.buildSyncReason(previousQty, targetQty, breakdown),
            },
          });

          productsUpdated += 1;
        }

        const rows = await tx.stockLevel.findMany({
          where: { companyId: targetCompanyId },
          include: {
            Product: { select: { name: true } },
            Company: { select: { name: true } },
          },
          orderBy: { productId: 'asc' },
        });

        return {
          companyId: targetCompanyId,
          totalLabelsCounted,
          productsUpdated,
          data: rows.map((row) => this.mapStockLevel(row)),
        };
      });

      return result;
    } catch (err) {
      handlePrismaError(err, 'StockLevel');
    }
  }

  async setMinimum(
    dto: SetMinimumStockDto,
    user: UserRequest,
  ): Promise<StockLevelItemDto> {
    try {
      const allowedRoles: Role[] = [
        Role.FACTORY,
        Role.SUPERADMIN,
        Role.DISTRIBUTOR,
        Role.AGENT,
        Role.RETAIL,
      ];

      if (!allowedRoles.includes(user.role)) {
        throw new UnauthorizedException(
          'Role Anda tidak diizinkan mengatur batas minimum stok',
        );
      }

      if (user.role !== Role.SUPERADMIN && user.subRole !== 'ADMIN') {
        throw new UnauthorizedException(
          'Hanya admin perusahaan yang dapat mengatur batas minimum stok',
        );
      }

      const product = await this.prisma.product.findUnique({
        where: { id: dto.productId },
      });

      if (!product) {
        throw new NotFoundException(`Product with id ${dto.productId} not found`);
      }

      const companyId =
        user.role === Role.SUPERADMIN ? product.companyId : user.companyId;

      if (
        user.role === Role.FACTORY &&
        product.companyId !== user.companyId
      ) {
        throw new UnauthorizedException(
          'Factory hanya dapat mengatur stok produk milik pabrik sendiri',
        );
      }

      const row = await this.prisma.stockLevel.upsert({
        where: {
          companyId_productId: {
            companyId,
            productId: dto.productId,
          },
        },
        create: {
          companyId,
          productId: dto.productId,
          quantity: 0,
          minimumStock: dto.minimumStock,
          maximumStock: dto.maximumStock ?? null,
        },
        update: {
          minimumStock: dto.minimumStock,
          maximumStock: dto.maximumStock ?? null,
        },
        include: {
          Product: { select: { name: true } },
          Company: { select: { name: true } },
        },
      });

      return this.mapStockLevel(row);
    } catch (err) {
      handlePrismaError(err, 'StockLevel');
    }
  }
}
