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

const REASON_LABELS: Record<ReturnReason, string> = {
  DAMAGED: 'Rusak',
  EXPIRED: 'Kadaluarsa',
  WRONG_PRODUCT: 'Salah Produk',
  OTHER: 'Lainnya',
};

@Injectable()
export class ReturnsService {
  constructor(private readonly prisma: PrismaService) {}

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

        await tx.returnHistory.create({
          data: {
            returnRequestId: id,
            handledBy: user.id,
            fromCompanyId: user.companyId,
            toCompanyId: null,
            notes: dto.notes,
          },
        });

        return updated;
      });

      return this.mapReturnWithRelations(result);
    } catch (err) {
      handlePrismaError(err, 'ReturnRequest', id);
    }
  }

  async getAnalytics(user: UserRequest): Promise<ReturnAnalyticsResponseDto> {
    if (user.role !== Role.FACTORY && user.role !== Role.SUPERADMIN) {
      throw new ForbiddenException('Hanya pabrik yang dapat melihat analisis return');
    }

    try {
      const returns = await this.prisma.returnRequest.findMany({
        include: {
          Label: { include: { Product: { select: { id: true, name: true } } } },
        },
        orderBy: { createdAt: 'asc' },
      });

      const totalReturns = returns.length;

      const productMap = new Map<number, { productName: string; count: number }>();
      for (const r of returns) {
        const pid = r.Label.productId;
        const existing = productMap.get(pid);
        if (existing) {
          existing.count += 1;
        } else {
          productMap.set(pid, {
            productName: r.Label.Product.name,
            count: 1,
          });
        }
      }

      const returnsByProduct = Array.from(productMap.entries()).map(
        ([productId, data]) => ({
          productId,
          productName: data.productName,
          count: data.count,
        }),
      );

      const reasonCounts = new Map<ReturnReason, number>();
      for (const r of returns) {
        reasonCounts.set(r.reason, (reasonCounts.get(r.reason) ?? 0) + 1);
      }

      const returnsByReason = Object.values(ReturnReason).map((reason) => {
        const count = reasonCounts.get(reason) ?? 0;
        return {
          reason,
          count,
          percentage: totalReturns > 0 ? Math.round((count / totalReturns) * 100) : 0,
        };
      });

      const monthMap = new Map<string, number>();
      for (const r of returns) {
        const month = r.createdAt.toISOString().slice(0, 7);
        monthMap.set(month, (monthMap.get(month) ?? 0) + 1);
      }

      const returnsByMonth = Array.from(monthMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, count]) => ({ month, count }));

      return plainToInstance(ReturnAnalyticsResponseDto, {
        totalReturns,
        returnsByProduct,
        returnsByReason,
        returnsByMonth,
      });
    } catch (err) {
      handlePrismaError(err, 'ReturnRequest', 'analytics');
    }
  }
}
