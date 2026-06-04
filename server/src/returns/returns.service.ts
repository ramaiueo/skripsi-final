import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { plainToInstance } from 'class-transformer';
import { handlePrismaError } from 'src/common/utils/prisma-exception.util';
import { CreateReturnDto } from './dto/request/create-return.dto';
import { ProcessReturnDto } from './dto/request/process-return.dto';
import { RejectReturnDto } from './dto/request/reject-return.dto';
import {
  ReturnAnalyticsResponseDto,
  ReturnResponseDto,
} from './dto/response/return-response.dto';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import {
  CompanyType,
  LabelStatus,
  Prisma,
  ReturnHistoryAction,
  ReturnReason,
  ReturnResolution,
  ReturnStatus,
  Role,
  TrackStatus,
} from '@prisma/client';

type TxClient = Prisma.TransactionClient;
import { StockLevelService } from 'src/stock-level/stock-level.service';
import { assertScannedMatchesReturnLabel, normalizeScannedId } from './utils/return-label.util';

const REASON_LABELS: Record<ReturnReason, string> = {
  DAMAGED: 'Rusak',
  EXPIRED: 'Kadaluarsa',
  WRONG_PRODUCT: 'Salah Produk',
  OTHER: 'Lainnya',
};

@Injectable()
export class ReturnsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stockLevelService: StockLevelService,
  ) {}

  private formatReturnDescription(
    reason: ReturnReason,
    description?: string | null,
    photoUrl?: string | null,
  ): string {
    const parts = [`Alasan: ${REASON_LABELS[reason]}`];
    if (description?.trim()) parts.push(`Detail: ${description.trim()}`);
    if (photoUrl) parts.push(`Foto bukti: ${photoUrl}`);
    return parts.join(' | ');
  }

  private mapReturnWithRelations(returnRequest: any): ReturnResponseDto {
    return plainToInstance(ReturnResponseDto, {
      ...returnRequest,
      productName: returnRequest.Label?.Product?.name,
      companyName: returnRequest.Company?.name,
      initiatorName: returnRequest.Initiator?.name,
      histories: returnRequest.histories,
    });
  }

  private roleToCompanyType(role: Role): CompanyType {
    switch (role) {
      case Role.FACTORY:
        return CompanyType.FACTORY;
      case Role.DISTRIBUTOR:
        return CompanyType.DISTRIBUTOR;
      case Role.AGENT:
        return CompanyType.AGENT;
      case Role.RETAIL:
        return CompanyType.RETAIL;
      default:
        return CompanyType.RETAIL;
    }
  }

  private getStatusFilterForRole(role: Role): ReturnStatus[] | null {
    switch (role) {
      case Role.RETAIL:
        return null;
      case Role.AGENT:
        return [ReturnStatus.PENDING];
      case Role.DISTRIBUTOR:
        return [ReturnStatus.AWAITING_DISTRIBUTOR_CONFIRM];
      case Role.FACTORY:
        return [ReturnStatus.AWAITING_FACTORY_APPROVAL];
      case Role.SUPERADMIN:
        return null;
      default:
        return [];
    }
  }

  private getNextStatus(current: ReturnStatus): ReturnStatus {
    const flow: Partial<Record<ReturnStatus, ReturnStatus>> = {
      [ReturnStatus.PENDING]: ReturnStatus.AWAITING_DISTRIBUTOR_CONFIRM,
      [ReturnStatus.AWAITING_DISTRIBUTOR_CONFIRM]:
        ReturnStatus.AWAITING_FACTORY_APPROVAL,
      [ReturnStatus.AWAITING_FACTORY_APPROVAL]: ReturnStatus.COMPLETED,
    };
    const next = flow[current];
    if (!next) {
      throw new BadRequestException(
        `Return dengan status ${current} tidak dapat diproses lebih lanjut`,
      );
    }
    return next;
  }

  private assertRoleCanProcess(user: UserRequest, status: ReturnStatus): void {
    const allowed: Partial<Record<ReturnStatus, Role>> = {
      [ReturnStatus.PENDING]: Role.AGENT,
      [ReturnStatus.AWAITING_DISTRIBUTOR_CONFIRM]: Role.DISTRIBUTOR,
      [ReturnStatus.AWAITING_FACTORY_APPROVAL]: Role.FACTORY,
    };
    const expectedRole = allowed[status];
    if (user.role !== expectedRole) {
      throw new UnauthorizedException(
        `Role ${user.role} tidak dapat memproses return dengan status ${status}`,
      );
    }
  }

  private processActionLabel(status: ReturnStatus): string {
    const map: Partial<Record<ReturnStatus, string>> = {
      [ReturnStatus.PENDING]: 'Agent menyetujui return',
      [ReturnStatus.AWAITING_DISTRIBUTOR_CONFIRM]:
        'Distributor mengonfirmasi penerimaan barang',
      [ReturnStatus.AWAITING_FACTORY_APPROVAL]:
        'Pabrik menyetujui final & menerbitkan label pengganti',
    };
    return map[status] ?? 'Memproses return';
  }

  private async resolveNextCompanyId(
    labelId: string,
    nextStatus: ReturnStatus,
  ): Promise<string | null> {
    const label = await this.prisma.label.findUnique({
      where: { id: labelId },
      include: {
        Product: { select: { companyId: true } },
        trackings: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!label) throw new NotFoundException('Label tidak ditemukan');

    if (nextStatus === ReturnStatus.COMPLETED) return null;

    if (nextStatus === ReturnStatus.AWAITING_FACTORY_APPROVAL) {
      return label.Product.companyId;
    }

    const agentTracking = label.trackings.find(
      (t) => t.companyType === CompanyType.AGENT && t.companyId,
    );
    const distributorTracking = label.trackings.find(
      (t) => t.companyType === CompanyType.DISTRIBUTOR && t.companyId,
    );

    if (nextStatus === ReturnStatus.AWAITING_DISTRIBUTOR_CONFIRM) {
      if (!distributorTracking?.companyId) {
        throw new BadRequestException(
          'Distributor untuk label ini tidak ditemukan dari riwayat tracking',
        );
      }
      return distributorTracking.companyId;
    }

    if (nextStatus === ReturnStatus.PENDING) {
      if (!agentTracking?.companyId) {
        throw new BadRequestException(
          'Agent untuk label ini tidak ditemukan dari riwayat tracking',
        );
      }
      return agentTracking.companyId;
    }

    return null;
  }

  private async issueReplacementLabel(
    tx: TxClient,
    params: {
      returnRequest: {
        id: string;
        labelId: string;
        companyId: string;
        Label: { productId: number; Product: { name: string; companyId: string } };
      };
      factoryCompanyId: string;
      userId: string;
    },
  ): Promise<{ replacementLabelId: string; replacementInvoiceId: string }> {
    const { returnRequest, factoryCompanyId, userId } = params;
    const product = returnRequest.Label.Product;
    const cleanName = product.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || 'PROD';
    const replacementInvoiceId = `REPLACE-${returnRequest.id}`;
    const replacementLabelId = `${replacementInvoiceId}-0001`;

    const existingInvoice = await tx.invoice.findUnique({
      where: { id: replacementInvoiceId },
    });
    if (existingInvoice) {
      const existingLabel = await tx.label.findUnique({
        where: { id: replacementLabelId },
      });
      if (existingLabel) {
        return { replacementLabelId, replacementInvoiceId };
      }
    }

    const agentTracking = await tx.tracking.findFirst({
      where: {
        labelId: returnRequest.labelId,
        companyType: CompanyType.AGENT,
        companyId: { not: null },
      },
      orderBy: { createdAt: 'asc' },
    });

    await tx.invoice.create({
      data: {
        id: replacementInvoiceId,
        productId: returnRequest.Label.productId,
        status: LabelStatus.FACTORY_DONE,
        qrCode: {},
        companyId: factoryCompanyId,
        nextCompanyId: agentTracking?.companyId ?? returnRequest.companyId,
      },
    });

    await tx.label.create({
      data: {
        id: replacementLabelId,
        qrCode: {},
        status: LabelStatus.FACTORY_DONE,
        productId: returnRequest.Label.productId,
        invoiceId: replacementInvoiceId,
      },
    });

    await tx.tracking.create({
      data: {
        userId,
        companyType: CompanyType.FACTORY,
        title: `Label Pengganti — ${product.name}`,
        description: `Invoice pengganti ${replacementInvoiceId} untuk return ${returnRequest.id} (label asal ${returnRequest.labelId})`,
        status: TrackStatus.RETURN_REPLACEMENT_ISSUED,
        labelId: replacementLabelId,
        companyId: factoryCompanyId,
      },
    });

    return { replacementLabelId, replacementInvoiceId };
  }

  async create(dto: CreateReturnDto, user: UserRequest): Promise<ReturnResponseDto> {
    if (user.role !== Role.RETAIL && user.role !== Role.SUPERADMIN) {
      throw new ForbiddenException('Hanya retail yang dapat membuat laporan return');
    }
    if (!user.companyId) {
      throw new BadRequestException('User tidak memiliki companyId');
    }

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const label = await tx.label.findUnique({
          where: { id: dto.labelId },
          include: { Product: { select: { name: true } } },
        });
        if (!label) throw new NotFoundException(`Label ${dto.labelId} tidak ditemukan`);

        const allowedStatuses: LabelStatus[] = [
          LabelStatus.ARRIVED_AT_RETAIL,
          LabelStatus.RETAIL_ACCEPTED,
          LabelStatus.PURCHASED_BY_CUSTOMER,
        ];
        if (!allowedStatuses.includes(label.status)) {
          throw new BadRequestException(
            `Label dengan status ${label.status} tidak dapat diretur`,
          );
        }

        const existing = await tx.returnRequest.findFirst({
          where: {
            labelId: dto.labelId,
            status: { notIn: [ReturnStatus.COMPLETED, ReturnStatus.REJECTED] },
          },
        });
        if (existing) {
          throw new BadRequestException('Return aktif untuk label ini sudah ada');
        }

        const returnId = `RETURN-${Date.now()}-${Math.round(Math.random() * 1000)}`;
        const trackingDescription = this.formatReturnDescription(
          dto.reason,
          dto.description,
          dto.photoUrl,
        );

        const returnRequest = await tx.returnRequest.create({
          data: {
            id: returnId,
            labelId: dto.labelId,
            initiatedBy: user.id,
            companyId: user.companyId!,
            reason: dto.reason,
            description: dto.description,
            photoUrl: dto.photoUrl,
            previousLabelStatus: label.status,
            status: ReturnStatus.PENDING,
          },
          include: {
            Label: { include: { Product: { select: { name: true } } } },
            Company: { select: { name: true } },
            Initiator: { select: { name: true } },
            histories: true,
          },
        });

        await tx.label.update({
          where: { id: dto.labelId },
          data: { status: LabelStatus.RETURNED },
        });

        await tx.tracking.create({
          data: {
            userId: user.id,
            companyType: CompanyType.RETAIL,
            title: `Return Request — ${label.Product.name}`,
            description: trackingDescription,
            status: TrackStatus.RETURN_INITIATED,
            labelId: dto.labelId,
            companyId: user.companyId!,
          },
        });

        await tx.returnHistory.create({
          data: {
            returnRequestId: returnId,
            handledBy: user.id,
            fromCompanyId: user.companyId!,
            toCompanyId: await this.resolveNextCompanyId(
              dto.labelId,
              ReturnStatus.PENDING,
            ),
            action: ReturnHistoryAction.CREATED,
            scannedLabelId: normalizeScannedId(dto.labelId),
            notes: dto.description ?? `Laporan return: ${REASON_LABELS[dto.reason]}`,
          },
        });

        await this.stockLevelService.applyReturnInitiated(tx, {
          companyId: user.companyId!,
          productId: label.productId,
          labelId: dto.labelId,
          returnReason: dto.reason,
        });

        return returnRequest;
      });

      return this.mapReturnWithRelations(result);
    } catch (err) {
      handlePrismaError(err, 'ReturnRequest', dto.labelId);
    }
  }

  private buildFindAllWhere(
    user: UserRequest,
    statusFilter: ReturnStatus[] | null,
  ): Prisma.ReturnRequestWhereInput {
    const where: Prisma.ReturnRequestWhereInput = {};

    if (user.role === Role.RETAIL && user.companyId) {
      where.companyId = user.companyId;
      return where;
    }

    if (user.role === Role.SUPERADMIN) {
      return where;
    }

    if (statusFilter !== null) {
      if (statusFilter.length === 0) {
        return { id: { in: [] } };
      }
      where.status = { in: statusFilter };
    }

    if (!user.companyId) {
      return { id: { in: [] } };
    }

    if (user.role === Role.AGENT) {
      where.Label = {
        trackings: {
          some: {
            companyType: CompanyType.AGENT,
            companyId: user.companyId,
          },
        },
      };
    } else if (user.role === Role.DISTRIBUTOR) {
      where.Label = {
        trackings: {
          some: {
            companyType: CompanyType.DISTRIBUTOR,
            companyId: user.companyId,
          },
        },
      };
    } else if (user.role === Role.FACTORY) {
      where.Label = { Product: { companyId: user.companyId } };
    }

    return where;
  }

  private async assertUserInReturnChain(
    user: UserRequest,
    labelId: string,
    retailCompanyId: string,
  ): Promise<void> {
    if (!user.companyId) {
      throw new BadRequestException('User tidak memiliki companyId');
    }

    const label = await this.prisma.label.findUnique({
      where: { id: labelId },
      include: {
        Product: { select: { companyId: true } },
        trackings: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!label) throw new NotFoundException('Label tidak ditemukan');

    const agentId = label.trackings.find(
      (t) => t.companyType === CompanyType.AGENT && t.companyId,
    )?.companyId;
    const distributorId = label.trackings.find(
      (t) => t.companyType === CompanyType.DISTRIBUTOR && t.companyId,
    )?.companyId;
    const factoryId = label.Product.companyId;

    const allowed =
      (user.role === Role.AGENT && agentId === user.companyId) ||
      (user.role === Role.DISTRIBUTOR && distributorId === user.companyId) ||
      (user.role === Role.FACTORY && factoryId === user.companyId) ||
      (user.role === Role.RETAIL && retailCompanyId === user.companyId);

    if (!allowed) {
      throw new ForbiddenException(
        'Return ini bukan bagian dari rantai distribusi perusahaan Anda',
      );
    }
  }

  async findAll(user: UserRequest): Promise<ReturnResponseDto[]> {
    try {
      const statusFilter = this.getStatusFilterForRole(user.role);
      const where = this.buildFindAllWhere(user, statusFilter);

      if (
        'id' in where &&
        where.id &&
        typeof where.id === 'object' &&
        'in' in where.id &&
        Array.isArray(where.id.in) &&
        where.id.in.length === 0
      ) {
        return [];
      }

      const returns = await this.prisma.returnRequest.findMany({
        where,
        include: {
          Label: { include: { Product: { select: { name: true } } } },
          Company: { select: { name: true } },
          Initiator: { select: { name: true } },
          histories: { orderBy: { createdAt: 'asc' } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return returns.map((r) => this.mapReturnWithRelations(r));
    } catch (err) {
      handlePrismaError(err, 'ReturnRequest', 'list');
    }
  }

  async process(
    id: string,
    dto: ProcessReturnDto,
    user: UserRequest,
  ): Promise<ReturnResponseDto> {
    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const returnRequest = await tx.returnRequest.findUnique({
          where: { id },
          include: {
            Label: {
              include: {
                Product: { select: { name: true, companyId: true } },
              },
            },
          },
        });
        if (!returnRequest) {
          throw new NotFoundException(`Return ${id} tidak ditemukan`);
        }

        this.assertRoleCanProcess(user, returnRequest.status);
        await this.assertUserInReturnChain(
          user,
          returnRequest.labelId,
          returnRequest.companyId,
        );

        assertScannedMatchesReturnLabel(
          dto.scannedLabelId,
          returnRequest.labelId,
        );

        const nextStatus = this.getNextStatus(returnRequest.status);
        const toCompanyId = await this.resolveNextCompanyId(
          returnRequest.labelId,
          nextStatus,
        );

        let replacementLabelId: string | undefined;
        let replacementInvoiceId: string | undefined;

        if (nextStatus === ReturnStatus.COMPLETED) {
          const replacement = await this.issueReplacementLabel(tx, {
            returnRequest: {
              id: returnRequest.id,
              labelId: returnRequest.labelId,
              companyId: returnRequest.companyId,
              Label: {
                productId: returnRequest.Label.productId,
                Product: {
                  name: returnRequest.Label.Product.name,
                  companyId: returnRequest.Label.Product.companyId,
                },
              },
            },
            factoryCompanyId: user.companyId,
            userId: user.id,
          });
          replacementLabelId = replacement.replacementLabelId;
          replacementInvoiceId = replacement.replacementInvoiceId;
        }

        const updated = await tx.returnRequest.update({
          where: { id },
          data: {
            status: nextStatus,
            ...(nextStatus === ReturnStatus.COMPLETED
              ? {
                  resolution: ReturnResolution.REPLACE,
                  replacementLabelId,
                  replacementInvoiceId,
                }
              : {}),
          },
          include: {
            Label: {
              include: {
                Product: { select: { name: true, companyId: true } },
              },
            },
            Company: { select: { name: true } },
            Initiator: { select: { name: true } },
            histories: { orderBy: { createdAt: 'asc' } },
          },
        });

        const roleLabel =
          user.role === Role.AGENT
            ? 'Agent'
            : user.role === Role.DISTRIBUTOR
              ? 'Distributor'
              : user.role === Role.FACTORY
                ? 'Pabrik'
                : user.role;

        const actionNote = this.processActionLabel(returnRequest.status);
        const trackingStatus =
          nextStatus === ReturnStatus.COMPLETED
            ? TrackStatus.RETURN_COMPLETED
            : TrackStatus.RETURN_FORWARDED;

        await tx.tracking.create({
          data: {
            userId: user.id,
            companyType: this.roleToCompanyType(user.role),
            title:
              nextStatus === ReturnStatus.COMPLETED
                ? `Return Selesai (Replace) — ${returnRequest.Label.Product.name}`
                : `Return Diverifikasi — ${returnRequest.Label.Product.name}`,
            description: `${roleLabel}: ${actionNote}. QR: ${normalizeScannedId(dto.scannedLabelId)}${dto.notes ? `. Catatan: ${dto.notes}` : ''}`,
            status: trackingStatus,
            labelId: returnRequest.labelId,
            companyId: user.companyId,
          },
        });

        if (nextStatus === ReturnStatus.COMPLETED && replacementLabelId) {
          await tx.tracking.create({
            data: {
              userId: user.id,
              companyType: CompanyType.FACTORY,
              title: `Label Pengganti Diterbitkan — ${returnRequest.Label.Product.name}`,
              description: `Invoice ${replacementInvoiceId}, label ${replacementLabelId}. Kirim ke retail melalui rantai distribusi.`,
              status: TrackStatus.RETURN_REPLACEMENT_ISSUED,
              labelId: replacementLabelId,
              companyId: user.companyId,
            },
          });
        }

        await tx.returnHistory.create({
          data: {
            returnRequestId: id,
            handledBy: user.id,
            fromCompanyId: user.companyId,
            toCompanyId,
            action:
              nextStatus === ReturnStatus.COMPLETED
                ? ReturnHistoryAction.REPLACEMENT_ISSUED
                : ReturnHistoryAction.APPROVED,
            scannedLabelId: normalizeScannedId(dto.scannedLabelId),
            notes: dto.notes ?? actionNote,
          },
        });

        if (nextStatus === ReturnStatus.COMPLETED && user.companyId) {
          await this.stockLevelService.applyReturnCompleted(tx, {
            factoryCompanyId: user.companyId,
            productId: returnRequest.Label.productId,
            labelId: returnRequest.labelId,
            returnReason: returnRequest.reason,
          });
          await this.stockLevelService.applyReplacementIssued(tx, {
            factoryCompanyId: user.companyId,
            productId: returnRequest.Label.productId,
            replacementLabelId: replacementLabelId!,
            returnRequestId: id,
          });
        }

        return updated;
      });

      return this.mapReturnWithRelations(result);
    } catch (err) {
      handlePrismaError(err, 'ReturnRequest', id);
    }
  }

  async reject(
    id: string,
    dto: RejectReturnDto,
    user: UserRequest,
  ): Promise<ReturnResponseDto> {
    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const returnRequest = await tx.returnRequest.findUnique({
          where: { id },
          include: {
            Label: { include: { Product: { select: { name: true } } } },
          },
        });
        if (!returnRequest) {
          throw new NotFoundException(`Return ${id} tidak ditemukan`);
        }

        if (
          returnRequest.status === ReturnStatus.COMPLETED ||
          returnRequest.status === ReturnStatus.REJECTED
        ) {
          throw new BadRequestException('Return sudah selesai atau ditolak');
        }

        this.assertRoleCanProcess(user, returnRequest.status);
        await this.assertUserInReturnChain(
          user,
          returnRequest.labelId,
          returnRequest.companyId,
        );

        assertScannedMatchesReturnLabel(
          dto.scannedLabelId,
          returnRequest.labelId,
        );

        const updated = await tx.returnRequest.update({
          where: { id },
          data: { status: ReturnStatus.REJECTED },
          include: {
            Label: { include: { Product: { select: { name: true } } } },
            Company: { select: { name: true } },
            Initiator: { select: { name: true } },
            histories: { orderBy: { createdAt: 'asc' } },
          },
        });

        await tx.tracking.create({
          data: {
            userId: user.id,
            companyType: this.roleToCompanyType(user.role),
            title: `Return Ditolak - ${returnRequest.Label.Product.name}`,
            description: `Return ditolak oleh ${user.role}. QR: ${normalizeScannedId(dto.scannedLabelId)}. Alasan: ${dto.notes}`,
            status: TrackStatus.RETURN_REJECTED,
            labelId: returnRequest.labelId,
            companyId: user.companyId,
          },
        });

        // Agar label muncul lagi di daftar retail (filter by lastTrackingCompanyId)
        await tx.tracking.create({
          data: {
            userId: returnRequest.initiatedBy,
            companyType: CompanyType.RETAIL,
            title: `Barang Kembali di Retail - ${returnRequest.Label.Product.name}`,
            description: `Return ditolak. Barang tetap di toko retail. Catatan: ${dto.notes}`,
            status: TrackStatus.RETURN_REJECTED,
            labelId: returnRequest.labelId,
            companyId: returnRequest.companyId,
          },
        });

        await tx.returnHistory.create({
          data: {
            returnRequestId: id,
            handledBy: user.id,
            fromCompanyId: user.companyId,
            toCompanyId: null,
            action: ReturnHistoryAction.REJECTED,
            scannedLabelId: normalizeScannedId(dto.scannedLabelId),
            notes: dto.notes,
          },
        });

        await tx.label.update({
          where: { id: returnRequest.labelId },
          data: {
            status:
              returnRequest.previousLabelStatus ?? LabelStatus.ARRIVED_AT_RETAIL,
          },
        });

        await this.stockLevelService.applyReturnRejected(tx, {
          companyId: returnRequest.companyId,
          productId: returnRequest.Label.productId,
          labelId: returnRequest.labelId,
          rejectedByRole: user.role,
          notes: dto.notes,
        });

        return updated;
      });

      return this.mapReturnWithRelations(result);
    } catch (err) {
      handlePrismaError(err, 'ReturnRequest', id);
    }
  }

  private roleDisplayLabel(role: Role | string): string {
    const map: Record<string, string> = {
      [Role.RETAIL]: 'Retail',
      [Role.AGENT]: 'Agent',
      [Role.DISTRIBUTOR]: 'Distributor',
      [Role.FACTORY]: 'Pabrik',
      [Role.SUPERADMIN]: 'Super Admin',
    };
    return map[role] ?? String(role);
  }

  private buildRoleNotesForAttempt(
    returnReq: {
      reason: ReturnReason;
      description: string | null;
      photoUrl: string | null;
      status: ReturnStatus;
      createdAt: Date;
      Company?: { name: string } | null;
      Initiator?: { name: string } | null;
      histories: {
        action: ReturnHistoryAction;
        notes: string | null;
        createdAt: Date;
        Handler: { name: string; role: Role } | null;
      }[];
    },
  ) {
    const roleNotes: {
      role: string;
      roleLabel: string;
      action: string;
      notes: string | null;
      handlerName: string | null;
      createdAt: Date;
    }[] = [];

    const photoNote = returnReq.photoUrl
      ? 'Foto bukti dilampirkan'
      : 'Tanpa foto bukti';

    roleNotes.push({
      role: Role.RETAIL,
      roleLabel: this.roleDisplayLabel(Role.RETAIL),
      action: 'Laporan return dari retail',
      notes: [
        `Alasan: ${REASON_LABELS[returnReq.reason]}`,
        returnReq.description?.trim(),
        photoNote,
      ]
        .filter(Boolean)
        .join(' · '),
      handlerName: returnReq.Initiator?.name ?? returnReq.Company?.name ?? null,
      createdAt: returnReq.createdAt,
    });

    const nonRetailHistories = returnReq.histories.filter(
      (h) => h.Handler?.role && h.Handler.role !== Role.RETAIL,
    );

    nonRetailHistories.forEach((h, index) => {
      const handlerRole = h.Handler!.role;
      const isLast = index === nonRetailHistories.length - 1;

      let action = 'Memproses & meneruskan return ke tahap berikutnya';
      if (h.action === ReturnHistoryAction.REJECTED) {
        action = 'Menolak return';
      } else if (h.action === ReturnHistoryAction.REPLACEMENT_ISSUED) {
        action = 'Pabrik selesai — label pengganti diterbitkan';
      } else if (h.action === ReturnHistoryAction.APPROVED) {
        action =
          handlerRole === Role.AGENT
            ? 'Agent menyetujui return'
            : handlerRole === Role.DISTRIBUTOR
              ? 'Distributor mengonfirmasi penerimaan'
              : handlerRole === Role.FACTORY
                ? 'Pabrik menyetujui final'
                : 'Menyetujui return';
      }

      roleNotes.push({
        role: handlerRole,
        roleLabel: this.roleDisplayLabel(handlerRole),
        action,
        notes: h.notes,
        handlerName: h.Handler?.name ?? null,
        createdAt: h.createdAt,
      });
    });

    return roleNotes;
  }

  async getAnalytics(user: UserRequest): Promise<ReturnAnalyticsResponseDto> {
    if (user.role !== Role.FACTORY && user.role !== Role.SUPERADMIN) {
      throw new ForbiddenException('Hanya pabrik yang dapat melihat analisis return');
    }

    try {
      const where: Prisma.ReturnRequestWhereInput =
        user.role === Role.FACTORY && user.companyId
          ? { Label: { Product: { companyId: user.companyId } } }
          : {};

      const returns = await this.prisma.returnRequest.findMany({
        where,
        include: {
          Label: { include: { Product: { select: { id: true, name: true } } } },
          Company: { select: { name: true } },
          Initiator: { select: { name: true } },
          histories: {
            orderBy: { createdAt: 'asc' },
            include: {
              Handler: { select: { name: true, role: true } },
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      });

      const byLabel = new Map<string, typeof returns>();
      for (const r of returns) {
        const list = byLabel.get(r.labelId) ?? [];
        list.push(r);
        byLabel.set(r.labelId, list);
      }

      const totalUniqueLabels = byLabel.size;
      const totalAttempts = returns.length;

      const productLabelSet = new Map<number, { productName: string; labels: Set<string> }>();
      const reasonByLabel = new Map<string, ReturnReason>();
      const monthByLabel = new Map<string, string>();

      const returnCases: {
        labelId: string;
        productId: number;
        productName: string;
        attemptCount: number;
        latestStatus: ReturnStatus;
        attempts: {
          id: string;
          reason: ReturnReason;
          description: string | null;
          status: ReturnStatus;
          photoUrl: string | null;
          hasPhoto: boolean;
          createdAt: Date;
          retailCompanyName: string | null;
          initiatorName: string | null;
          roleNotes: {
            role: string;
            roleLabel: string;
            action: string;
            notes: string | null;
            handlerName: string | null;
            createdAt: Date;
          }[];
        }[];
      }[] = [];

      for (const [labelId, attempts] of byLabel.entries()) {
        const latest = attempts[attempts.length - 1];
        const productId = latest.Label.productId;
        const productName = latest.Label.Product.name;

        if (!productLabelSet.has(productId)) {
          productLabelSet.set(productId, {
            productName,
            labels: new Set(),
          });
        }
        productLabelSet.get(productId)!.labels.add(labelId);

        reasonByLabel.set(labelId, latest.reason);
        monthByLabel.set(labelId, latest.createdAt.toISOString().slice(0, 7));

        returnCases.push({
          labelId,
          productId,
          productName,
          attemptCount: attempts.length,
          latestStatus: latest.status,
          attempts: attempts.map((r) => ({
            id: r.id,
            reason: r.reason,
            description: r.description,
            status: r.status,
            photoUrl: r.photoUrl,
            hasPhoto: Boolean(r.photoUrl),
            createdAt: r.createdAt,
            retailCompanyName: r.Company?.name ?? null,
            initiatorName: r.Initiator?.name ?? null,
            roleNotes: this.buildRoleNotesForAttempt(r),
          })),
        });
      }

      returnCases.sort(
        (a, b) =>
          new Date(b.attempts[b.attempts.length - 1].createdAt).getTime() -
          new Date(a.attempts[a.attempts.length - 1].createdAt).getTime(),
      );

      const returnsByProduct = Array.from(productLabelSet.entries()).map(
        ([productId, data]) => ({
          productId,
          productName: data.productName,
          count: data.labels.size,
        }),
      );

      const reasonCounts = new Map<ReturnReason, number>();
      for (const reason of reasonByLabel.values()) {
        reasonCounts.set(reason, (reasonCounts.get(reason) ?? 0) + 1);
      }

      const returnsByReason = Object.values(ReturnReason).map((reason) => {
        const count = reasonCounts.get(reason) ?? 0;
        return {
          reason,
          count,
          percentage:
            totalUniqueLabels > 0
              ? Math.round((count / totalUniqueLabels) * 100)
              : 0,
        };
      });

      const monthMap = new Map<string, number>();
      for (const month of monthByLabel.values()) {
        monthMap.set(month, (monthMap.get(month) ?? 0) + 1);
      }

      const returnsByMonth = Array.from(monthMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, count]) => ({ month, count }));

      return plainToInstance(ReturnAnalyticsResponseDto, {
        totalUniqueLabels,
        totalAttempts,
        totalReturns: totalUniqueLabels,
        returnsByProduct,
        returnsByReason,
        returnsByMonth,
        returnCases,
      });
    } catch (err) {
      handlePrismaError(err, 'ReturnRequest', 'analytics');
    }
  }
}
