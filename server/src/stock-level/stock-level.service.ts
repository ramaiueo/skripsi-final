import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LabelStatus, Prisma, Role } from '@prisma/client';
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

    const existing = await tx.stockLevel.findUnique({
      where: { companyId_productId: { companyId, productId } },
    });

    const nextQuantity = (existing?.quantity ?? 0) + changeAmount;
    if (nextQuantity < 0) {
      throw new BadRequestException(
        `Stok tidak cukup untuk produk ${productId} di perusahaan ${companyId}`,
      );
    }

    const stockLevel = existing
      ? await tx.stockLevel.update({
          where: { id: existing.id },
          data: { quantity: nextQuantity },
        })
      : await tx.stockLevel.create({
          data: {
            companyId,
            productId,
            quantity: nextQuantity,
          },
        });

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

  private async countLabelsByCompanyProduct(
    filterCompanyId?: string,
  ): Promise<Map<string, Map<number, number>>> {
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

    const counts = new Map<string, Map<number, number>>();

    for (const label of labels) {
      const holderCompanyId = this.resolveLabelHolderCompany(label);
      if (filterCompanyId && holderCompanyId !== filterCompanyId) continue;

      if (!counts.has(holderCompanyId)) {
        counts.set(holderCompanyId, new Map());
      }
      const productMap = counts.get(holderCompanyId)!;
      productMap.set(
        label.productId,
        (productMap.get(label.productId) ?? 0) + 1,
      );
    }

    return counts;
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

      const counts = await this.countLabelsByCompanyProduct(targetCompanyId);
      const productCounts =
        counts.get(targetCompanyId) ?? new Map<number, number>();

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

          await tx.stockHistory.create({
            data: {
              stockLevelId: stockLevel.id,
              companyId: targetCompanyId,
              productId,
              changeAmount: targetQty - previousQty,
              quantityAfter: targetQty,
              reason: 'Sinkronisasi dari label/QR yang sudah ada',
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
