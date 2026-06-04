import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { LabelFilterDto } from './dto/request/label-filter.dto';
import { handlePrismaError } from 'src/common/utils/prisma-exception.util';
import {
  CompanyType,
  LabelStatus,
  Prisma,
  QcResult,
  Role,
  TrackStatus,
} from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import {
  GetAllLabelResponseDto,
  GetLabelResponseDto,
} from './dto/response/read-response.dto';
import { UpdateLabelDto } from './dto/request/update-label.dto';
import { UpdateLabelResponseDto } from './dto/response/update-response.dto';
import { DeleteLabelResponseDto } from './dto/response/delete-response.dto';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import { BuyDto } from './dto/request/buy.dto';
import { BulkBuyDto } from './dto/request/bulkBuy.dto';
import { StockLevelService } from 'src/stock-level/stock-level.service';
import {
  buildQcConditionNote,
  getTrackingStageLabel,
} from './customer-journey.util';
import { resolveTrackingTitleDescription } from '../tracking/tracking-copy.util';
import { CustomerJourneyResponseDto } from './dto/response/customer-journey-response.dto';

@Injectable()
export class LabelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stockLevelService: StockLevelService,
  ) {}
  // create(createLabelDto: CreateLabelDto) {
  //   return 'This action adds a new label';
  // }

  async findAll(filters: LabelFilterDto): Promise<GetAllLabelResponseDto> {
    try {
      const {
        status,
        statuses,
        companyId,
        productId,
        penjualanId,
        invoiceId,
        minCreatedDate,
        minUpdatedDate,
        page = 1,
        limit,
        sortBy,
        sortOrder,
      } = filters;

      const statusList = statuses
        ? (statuses.split(',').map((s) => s.trim()) as LabelStatus[])
        : undefined;

      const where: Prisma.LabelWhereInput = {
        status: status ?? (statusList ? { in: statusList } : undefined),
        productId: productId ?? undefined,
        penjualanId: penjualanId ?? undefined,
        invoiceId: invoiceId ?? undefined,
        createdAt: { gte: minCreatedDate ?? undefined },
        updatedAt: { gte: minUpdatedDate ?? undefined },
      };
      const orderBy: Prisma.LabelOrderByWithRelationInput = {};
      if (sortBy && ['status', 'createdAt', 'updatedAt'].includes(sortBy)) {
        orderBy[sortBy] = sortOrder === 'desc' ? 'desc' : 'asc';
      } else {
        orderBy.createdAt = 'asc';
      }
      const labels = await this.prisma.label.findMany({
        where,
        include: {
          trackings: {
            orderBy: { createdAt: 'desc' },
            select: { id: true, companyId: true },
          },
        },
        orderBy,
      });

      const mapped = labels.map((l) => {
        const lastTracking = l.trackings[0];
        return plainToInstance(GetLabelResponseDto, {
          ...l,
          trackings: l.trackings.map((t) => t.id),
          lastTrackingCompanyId: lastTracking?.companyId ?? null,
        });
      });

      const filtered = companyId
        ? mapped.filter((l) => l.lastTrackingCompanyId === companyId)
        : mapped;

      const total = filtered.length;
      const paginated =
        limit != null && limit > 0
          ? filtered.slice((page - 1) * limit, page * limit)
          : filtered;

      return plainToInstance(GetAllLabelResponseDto, {
        data: paginated,
        meta: {
          page,
          limit,
          total,
          totalPages: limit ? Math.ceil(total / limit) : 1,
        },
      });
    } catch (err) {
      handlePrismaError(err, 'Label');
    }
  }

  async findOne(id: string): Promise<GetLabelResponseDto> {
    try {
      const label = await this.prisma.label.findUnique({
        where: { id },
        include: {
          // Product: true,
          // Penjualan: true,
          // Invoice: true,
          trackings: { select: { id: true } },
        },
      });
      if (!label) throw new NotFoundException(`Label with ID ${id} not found`);
      return plainToInstance(GetLabelResponseDto, {
        ...label,
        trackings: label.trackings.map((t) => t.id),
      });
    } catch (err) {
      handlePrismaError(err, 'Label', id);
    }
  }

  async bulkBuy(
    dto: BulkBuyDto,
    user: UserRequest,
  ): Promise<UpdateLabelResponseDto[]> {
    const { labelIds, title, description, paymentMethod } = dto;

    if (!labelIds || labelIds.length === 0) {
      throw new BadRequestException('At least one label ID is required');
    }

    return this.prisma.$transaction(async (tx) => {
      const labels = await tx.label.findMany({
        where: { id: { in: labelIds } },
        include: { Product: true },
      });

      if (labels.length !== labelIds.length) {
        const foundIds = new Set(labels.map((l) => l.id));
        const missing = labelIds.filter((id) => !foundIds.has(id));
        throw new NotFoundException(`Labels not found: ${missing.join(', ')}`);
      }

      for (const label of labels) {
        if (label.status !== LabelStatus.ARRIVED_AT_RETAIL) {
          throw new BadRequestException(
            `Label ${label.id} is not ready for purchase`,
          );
        }
      }

      const totalHarga = labels.reduce(
        (sum, label) => sum + label.Product.price,
        0,
      );

      const penjualan = await tx.penjualan.create({
        data: {
          totalHarga,
          paymentMethod,
        },
      });

      const results: UpdateLabelResponseDto[] = [];

      for (const label of labels) {
        const updatedLabel = await tx.label.update({
          where: { id: label.id },
          data: {
            status: LabelStatus.PURCHASED_BY_CUSTOMER,
            penjualanId: penjualan.id,
          },
          include: {
            Product: true,
            trackings: { select: { id: true } },
          },
        });

        const tracking = await tx.tracking.create({
          data: {
            userId: user.id,
            companyType: CompanyType.CONSUMER,
            title,
            description,
            status: TrackStatus.PURCHASED_BY_CUSTOMER,
            labelId: label.id,
            companyId: user.companyId,
          },
        });

        await this.stockLevelService.applyStockForTrackingStatus(tx, {
          labelId: label.id,
          newStatus: LabelStatus.PURCHASED_BY_CUSTOMER,
          receiverCompanyId: user.companyId,
          trackingId: tracking.id,
        });

        results.push(
          plainToInstance(UpdateLabelResponseDto, {
            ...updatedLabel,
            productId: updatedLabel.productId,
            invoiceId: updatedLabel.invoiceId,
            penjualanId: updatedLabel.penjualanId,
            trackings: updatedLabel.trackings.map((t) => t.id),
          }),
        );
      }

      return results;
    });
  }

  async buy(
    id: string,
    dto: BuyDto,
    user: UserRequest,
  ): Promise<UpdateLabelResponseDto> {
    try {
      const label = await this.findOne(id);
      if (!label) throw new NotFoundException(`Label with ID ${id} not found`);
      if (dto.status !== LabelStatus.PURCHASED_BY_CUSTOMER) {
        throw new BadRequestException(
          `This status is not meant to be sent through this API. Use '/:id' instead`,
        );
      }
      if (label.status !== LabelStatus.ARRIVED_AT_RETAIL) {
        throw new BadRequestException(
          `Label ${label.id} is not ready for purchase`,
        );
      }
      const updated = await this.prisma.$transaction(async (tx) => {
        const updateData: Prisma.LabelUpdateInput = {
          status: dto.status,
        };
        const update = await tx.label.update({
          where: { id },
          data: updateData,
          include: {
            Product: true,
            // Penjualan: { select: { id: true } },
            // Invoice: { select: { id: true } },
            trackings: { select: { id: true } },
          },
        });
        const penjualan = await tx.penjualan.create({
          data: {
            totalHarga: update.Product.price,
            paymentMethod: dto.paymentMethod,
          },
        });
        await tx.label.update({
          where: { id },
          data: {
            penjualanId: penjualan.id,
          },
        });
        const tracking = await tx.tracking.create({
          data: {
            userId: user.id,
            companyType: 'CONSUMER',
            title: dto.title,
            description: dto.description,
            status: LabelStatus.PURCHASED_BY_CUSTOMER,
            labelId: id,
            companyId: user.companyId,
          },
        });

        await this.stockLevelService.applyStockForTrackingStatus(tx, {
          labelId: id,
          newStatus: LabelStatus.PURCHASED_BY_CUSTOMER,
          receiverCompanyId: user.companyId,
          trackingId: tracking.id,
        });
        return update;
      });
      return plainToInstance(UpdateLabelResponseDto, {
        ...updated,
        productId: updated.productId,
        invoiceId: updated.invoiceId,
        penjualanId: updated.penjualanId,
        trackings: updated.trackings.map((t) => t.id),
      });
    } catch (err) {
      handlePrismaError(err, 'Label', id);
    }
  }

  async update(
    id: string,
    updateLabelDto: UpdateLabelDto,
    user: UserRequest,
  ): Promise<UpdateLabelResponseDto> {
    try {
      const label = await this.findOne(id);
      if (!label) throw new NotFoundException(`Label with ID ${id} not found`);
      if (
        updateLabelDto.status === LabelStatus.FACTORY_DONE ||
        updateLabelDto.status === LabelStatus.PURCHASED_BY_CUSTOMER
      ) {
        throw new BadRequestException(
          `This status is not meant to be sent through this API.`,
        );
      }
      const userData = await this.prisma.user.findUnique({
        where: { id: user.id },
        select: { companyId: true },
      });
      if (
        (updateLabelDto.status === LabelStatus.DISTRIBUTOR_ACCEPTED &&
          user.role !== Role.DISTRIBUTOR) ||
        (updateLabelDto.status === LabelStatus.AGENT_ACCEPTED &&
          user.role !== Role.AGENT) ||
        (updateLabelDto.status === LabelStatus.RETAIL_ACCEPTED &&
          user.role !== Role.RETAIL)
      ) {
        throw new UnauthorizedException(
          `${user.role} is forbidden to update status to ${updateLabelDto.status}`,
        );
      }

      let status: TrackStatus | undefined;
      if (
        updateLabelDto.status === LabelStatus.DISTRIBUTOR_ACCEPTED ||
        updateLabelDto.status === LabelStatus.AGENT_ACCEPTED ||
        updateLabelDto.status === LabelStatus.RETAIL_ACCEPTED
      ) {
        status = updateLabelDto.status as TrackStatus;
      }
      const updated = await this.prisma.$transaction(async (tx) => {
        const updateData: Prisma.LabelUpdateInput = {
          status: updateLabelDto.status,
        };
        const update = await tx.label.update({
          where: { id },
          data: updateData,
          include: {
            // Product: { select: { id: true } },
            // Penjualan: { select: { id: true } },
            // Invoice: { select: { id: true } },
            trackings: { select: { id: true } },
          },
        });
        if (status) {
          let type: CompanyType;
          if (user.role === Role.SUPERADMIN || user.role === Role.CONSUMER) {
            throw new BadRequestException(
              `${user.role} doesn't have companyId therefore cannot update invoice to ${updateLabelDto.status}`,
            );
          } else {
            if (user.role === Role.DISTRIBUTOR) {
              type = CompanyType.DISTRIBUTOR;
            } else if (user.role === Role.AGENT) {
              type = CompanyType.AGENT;
            } else {
              type = CompanyType.RETAIL;
            }
          }
          const receiverCompany = await tx.company.findUnique({
            where: { id: userData!.companyId! },
            select: { name: true, type: true },
          });
          const { title, description } = resolveTrackingTitleDescription(
            status,
            {
              name: receiverCompany?.name ?? 'Perusahaan',
              type: receiverCompany?.type ?? type,
            },
            {
              title: updateLabelDto.title,
              description: updateLabelDto.description,
            },
          );
          const tracking = await tx.tracking.create({
            data: {
              userId: user.id,
              companyType: type,
              title,
              description,
              status,
              labelId: id,
              companyId: userData!.companyId!,
            },
          });

          if (updateLabelDto.status) {
            await this.stockLevelService.applyStockForTrackingStatus(tx, {
              labelId: id,
              newStatus: updateLabelDto.status,
              receiverCompanyId: userData!.companyId!,
              trackingId: tracking.id,
            });
          }
        }
        return update;
      });
      return plainToInstance(UpdateLabelResponseDto, {
        ...updated,
        productId: updated.productId,
        invoiceId: updated.invoiceId,
        penjualanId: updated.penjualanId,
        trackings: updated.trackings.map((t) => t.id),
      });
    } catch (err) {
      handlePrismaError(err, 'Label', id);
    }
  }

  async remove(id: string, user: UserRequest): Promise<DeleteLabelResponseDto> {
    try {
      const label = await this.findOne(id);
      if (!label) throw new NotFoundException(`Label with ID ${id} not found`);
      const invoice = await this.prisma.invoice.findUnique({
        where: { id: label.invoiceId },
      });
      if (!invoice)
        throw new NotFoundException(`Label with ID ${id} not found`);
      if (
        invoice.companyId !== user.companyId ||
        invoice.nextCompanyId !== user.companyId
      )
        throw new UnauthorizedException(
          `Removing other company's label is forbidden`,
        );
      const deleteQuery = await this.prisma.label.delete({
        where: { id },
        include: {
          // Product: { select: { id: true } },
          // Penjualan: { select: { id: true } },
          // Invoice: { select: { id: true } },
          trackings: { select: { id: true } },
        },
      });
      return plainToInstance(DeleteLabelResponseDto, {
        ...deleteQuery,
        trackings: deleteQuery.trackings.map((t) => t.id),
      });
    } catch (err) {
      handlePrismaError(err, 'Label', id);
    }
  }

  async getCustomerJourney(labelId: string): Promise<CustomerJourneyResponseDto> {
    try {
      const label = await this.prisma.label.findUnique({
        where: { id: labelId },
        include: {
          Product: { include: { Company: true } },
          Invoice: {
            include: {
              Company: true,
              qcChecklist: true,
            },
          },
          trackings: {
            orderBy: { createdAt: 'asc' },
            include: {
              Company: { select: { name: true, type: true } },
              pic: { select: { name: true } },
            },
          },
        },
      });

      if (!label) {
        throw new NotFoundException(`Label with ID ${labelId} not found`);
      }

      const qc = label.Invoice.qcChecklist;
      const factoryCompany = label.Invoice.Company;
      const productCompany = label.Product.Company;

      const RETURN_STATUSES: TrackStatus[] = [
        TrackStatus.RETURN_INITIATED,
        TrackStatus.RETURN_FORWARDED,
        TrackStatus.RETURN_COMPLETED,
        TrackStatus.RETURN_REJECTED,
        TrackStatus.RETURN_REPLACEMENT_ISSUED,
      ];

      type TimelineRow = {
        id: string;
        stageLabel: string;
        title: string;
        description: string;
        companyName: string;
        companyType: string;
        handlerName: string | null;
        occurredAt: Date;
        conditionNote: string;
        isReturnEvent: boolean;
      };

      const timeline: TimelineRow[] = [];

      if (qc) {
        timeline.push({
          id: `qc-${qc.id}`,
          stageLabel: 'QC Checklist Pabrik',
          title:
            qc.result === QcResult.PASSED
              ? 'Lolos pemeriksaan kualitas'
              : 'Tidak lolos pemeriksaan kualitas',
          description: `Batch ${qc.batchNumber} · ${factoryCompany.name}`,
          companyName: factoryCompany.name,
          companyType: CompanyType.FACTORY,
          handlerName: null,
          occurredAt: qc.createdAt,
          conditionNote: buildQcConditionNote(qc),
          isReturnEvent: false,
        });
      }

      for (const t of label.trackings) {
        const companyName = t.Company?.name ?? 'Tidak diketahui';
        timeline.push({
          id: t.id,
          stageLabel: getTrackingStageLabel(t.status, t.companyType),
          title: t.title,
          description: t.description,
          companyName,
          companyType: t.companyType,
          handlerName: t.pic?.name ?? null,
          occurredAt: t.createdAt,
          conditionNote: t.description,
          isReturnEvent: RETURN_STATUSES.includes(t.status),
        });
      }

      timeline.sort(
        (a, b) => a.occurredAt.getTime() - b.occurredAt.getTime(),
      );

      const batch = qc
        ? {
            batchNumber: qc.batchNumber,
            productionDate: qc.productionDate,
            expiredDate: qc.expiredDate,
            invoiceId: label.invoiceId,
          }
        : null;

      return plainToInstance(CustomerJourneyResponseDto, {
        labelId: label.id,
        currentStatus: label.status,
        product: {
          id: label.Product.id,
          name: label.Product.name,
          description: label.Product.description,
          factoryName: productCompany.name,
        },
        batch,
        qc: qc
          ? {
              result: qc.result,
              conditionNote: buildQcConditionNote(qc),
              checkedAt: qc.createdAt,
            }
          : null,
        timeline,
      });
    } catch (err) {
      handlePrismaError(err, 'Label', labelId);
    }
  }
}
