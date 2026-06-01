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
  ReturnReason,
  ReturnStatus,
  Role,
  TrackStatus,
} from '@prisma/client';
import { StockLevelService } from 'src/stock-level/stock-level.service';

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
        return [ReturnStatus.PENDING, ReturnStatus.IN_TRANSIT_TO_AGENT];
      case Role.DISTRIBUTOR:
        return [ReturnStatus.IN_TRANSIT_TO_DISTRIBUTOR];
      case Role.FACTORY:
        return [ReturnStatus.IN_TRANSIT_TO_FACTORY];
      case Role.SUPERADMIN:
        return null;
      default:
        return [];
    }
  }

  private getNextStatus(current: ReturnStatus): ReturnStatus {
    const flow: Partial<Record<ReturnStatus, ReturnStatus>> = {
      [ReturnStatus.PENDING]: ReturnStatus.IN_TRANSIT_TO_DISTRIBUTOR,
      [ReturnStatus.IN_TRANSIT_TO_AGENT]: ReturnStatus.IN_TRANSIT_TO_DISTRIBUTOR,
      [ReturnStatus.IN_TRANSIT_TO_DISTRIBUTOR]: ReturnStatus.IN_TRANSIT_TO_FACTORY,
      [ReturnStatus.IN_TRANSIT_TO_FACTORY]: ReturnStatus.COMPLETED,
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
      [ReturnStatus.IN_TRANSIT_TO_AGENT]: Role.AGENT,
      [ReturnStatus.IN_TRANSIT_TO_DISTRIBUTOR]: Role.DISTRIBUTOR,
      [ReturnStatus.IN_TRANSIT_TO_FACTORY]: Role.FACTORY,
    };
    const expectedRole = allowed[status];
    if (user.role !== expectedRole && user.role !== Role.SUPERADMIN) {
      throw new UnauthorizedException(
        `Role ${user.role} tidak dapat memproses return dengan status ${status}`,
      );
    }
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

    if (nextStatus === ReturnStatus.IN_TRANSIT_TO_FACTORY) {
      return label.Product.companyId;
    }

    const agentTracking = label.trackings.find(
      (t) => t.companyType === CompanyType.AGENT && t.companyId,
    );
    const distributorTracking = label.trackings.find(
      (t) => t.companyType === CompanyType.DISTRIBUTOR && t.companyId,
    );

    if (nextStatus === ReturnStatus.IN_TRANSIT_TO_DISTRIBUTOR) {
      if (!distributorTracking?.companyId) {
        throw new BadRequestException(
          'Distributor untuk label ini tidak ditemukan dari riwayat tracking',
        );
      }
      return distributorTracking.companyId;
    }

    if (nextStatus === ReturnStatus.IN_TRANSIT_TO_AGENT) {
      if (!agentTracking?.companyId) {
        throw new BadRequestException(
          'Agent untuk label ini tidak ditemukan dari riwayat tracking',
        );
      }
      return agentTracking.companyId;
    }

    return null;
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
            status: ReturnStatus.IN_TRANSIT_TO_AGENT,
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
            title: `Return Dimulai - ${label.Product.name}`,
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
              ReturnStatus.IN_TRANSIT_TO_AGENT,
            ),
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

  async findAll(user: UserRequest): Promise<ReturnResponseDto[]> {
    try {
      const statusFilter = this.getStatusFilterForRole(user.role);
      const where: any = {};

      if (user.role === Role.RETAIL && user.companyId) {
        where.companyId = user.companyId;
      } else if (statusFilter !== null) {
        if (statusFilter.length === 0) return [];
        where.status = { in: statusFilter };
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
            Label: { include: { Product: { select: { name: true } } } },
          },
        });
        if (!returnRequest) {
          throw new NotFoundException(`Return ${id} tidak ditemukan`);
        }

        this.assertRoleCanProcess(user, returnRequest.status);
        if (!user.companyId) {
          throw new BadRequestException('User tidak memiliki companyId');
        }

        const nextStatus = this.getNextStatus(returnRequest.status);
        const toCompanyId = await this.resolveNextCompanyId(
          returnRequest.labelId,
          nextStatus,
        );

        const updated = await tx.returnRequest.update({
          where: { id },
          data: { status: nextStatus },
          include: {
            Label: { include: { Product: { select: { name: true } } } },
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

        const trackingStatus =
          nextStatus === ReturnStatus.COMPLETED
            ? TrackStatus.RETURN_COMPLETED
            : TrackStatus.RETURN_FORWARDED;

        await tx.tracking.create({
          data: {
            userId: user.id,
            companyType: this.roleToCompanyType(user.role),
            title: `Return Diteruskan - ${returnRequest.Label.Product.name}`,
            description: `${roleLabel} memproses return. Status: ${nextStatus}${dto.notes ? `. Catatan: ${dto.notes}` : ''}`,
            status: trackingStatus,
            labelId: returnRequest.labelId,
            companyId: user.companyId,
          },
        });

        await tx.returnHistory.create({
          data: {
            returnRequestId: id,
            handledBy: user.id,
            fromCompanyId: user.companyId,
            toCompanyId,
            notes: dto.notes,
          },
        });

        if (nextStatus === ReturnStatus.COMPLETED && user.companyId) {
          await this.stockLevelService.applyReturnCompleted(tx, {
            factoryCompanyId: user.companyId,
            productId: returnRequest.Label.productId,
            labelId: returnRequest.labelId,
            returnReason: returnRequest.reason,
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
        if (!user.companyId) {
          throw new BadRequestException('User tidak memiliki companyId');
        }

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
            description: `Return ditolak oleh ${user.role}. Alasan: ${dto.notes}`,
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
      if (isLast && returnReq.status === ReturnStatus.REJECTED) {
        action = 'Menolak return';
      } else if (isLast && returnReq.status === ReturnStatus.COMPLETED) {
        action = 'Return selesai diterima di pabrik';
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
      const returns = await this.prisma.returnRequest.findMany({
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
