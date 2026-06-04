import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  forwardRef,
} from '@nestjs/common';
import { InvoicesService } from 'src/invoices/invoices.service';
import { LabelStatus, QcResult, Role } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import { CreateQcChecklistDto } from './dto/request/create-qc-checklist.dto';
import { plainToInstance } from 'class-transformer';
import {
  QcChecklistResponseDto,
  QcPendingInvoiceDto,
} from './dto/response/qc-checklist-response.dto';
import { handlePrismaError } from 'src/common/utils/prisma-exception.util';

function extractBatchFromInvoiceId(invoiceId: string): string {
  const parts = invoiceId.split('-');
  return parts[parts.length - 1] || invoiceId;
}

/** Parse YYYY-MM-DD as local calendar date (avoids UTC midnight comparison bugs). */
function parseDateOnly(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function computeQcResult(dto: CreateQcChecklistDto): QcResult {
  if (dto.weightOk && dto.sealOk && dto.labelOk) {
    return QcResult.PASSED;
  }
  return QcResult.FAILED;
}

@Injectable()
export class QcChecklistService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => InvoicesService))
    private readonly invoicesService: InvoicesService,
  ) {}

  private assertFactoryAccess(user: UserRequest) {
    if (user.role !== Role.FACTORY && user.role !== Role.SUPERADMIN) {
      throw new UnauthorizedException('Hanya admin pabrik yang dapat mengisi QC');
    }
    if (user.role === Role.FACTORY && !user.companyId) {
      throw new UnauthorizedException('Company pabrik tidak ditemukan');
    }
  }

  private toResponse(
    row: {
      id: string;
      invoiceId: string;
      productName: string;
      batchNumber: string;
      productionDate: Date;
      expiredDate: Date;
      weightOk: boolean;
      sealOk: boolean;
      labelOk: boolean;
      result: QcResult;
      notes: string | null;
      checkedBy: string;
      companyId: string;
      createdAt: Date;
      updatedAt: Date;
      Checker?: { name: string };
      labelIds?: string[];
    },
  ): QcChecklistResponseDto {
    return plainToInstance(QcChecklistResponseDto, {
      ...row,
      checkerName: row.Checker?.name,
      Checker: undefined,
    });
  }

  async create(
    dto: CreateQcChecklistDto,
    user: UserRequest,
  ): Promise<QcChecklistResponseDto> {
    try {
      this.assertFactoryAccess(user);

      const invoice = await this.prisma.invoice.findUnique({
        where: { id: dto.invoiceId },
        include: {
          Product: true,
          qcChecklist: { include: { Checker: { select: { name: true } } } },
        },
      });

      if (!invoice) {
        throw new NotFoundException(`Invoice ${dto.invoiceId} tidak ditemukan`);
      }

      if (invoice.status !== LabelStatus.FACTORY_DONE) {
        throw new BadRequestException(
          'QC hanya dapat diisi untuk invoice dengan status FACTORY_DONE',
        );
      }

      if (
        user.role === Role.FACTORY &&
        user.companyId !== invoice.companyId
      ) {
        throw new UnauthorizedException(
          'Invoice ini bukan milik pabrik Anda',
        );
      }

      const productionDate = parseDateOnly(dto.productionDate);
      const expiredDate = parseDateOnly(dto.expiredDate);
      if (expiredDate < productionDate) {
        throw new BadRequestException(
          'Tanggal expired tidak boleh sebelum tanggal produksi',
        );
      }

      const result =
        dto.result === QcResult.PASSED ? computeQcResult(dto) : QcResult.FAILED;

      if (dto.result === QcResult.PASSED && result !== QcResult.PASSED) {
        throw new BadRequestException(
          'Status Lolos QC memerlukan semua checklist (berat, segel, label) terpenuhi',
        );
      }

      const companyId = user.companyId ?? invoice.companyId;
      const data = {
        productName: dto.productName.trim(),
        batchNumber: dto.batchNumber.trim(),
        productionDate,
        expiredDate,
        weightOk: dto.weightOk,
        sealOk: dto.sealOk,
        labelOk: dto.labelOk,
        result,
        notes: dto.notes?.trim() || null,
        checkedBy: user.id,
        companyId,
      };

      if (invoice.qcChecklist) {
        if (invoice.qcChecklist.result === QcResult.PASSED) {
          throw new BadRequestException(
            'Invoice ini sudah lulus QC dan tidak dapat diubah',
          );
        }
        throw new BadRequestException(
          'Invoice ini tidak lolos QC. Generate label/invoice baru untuk batch berikutnya.',
        );
      }

      const saved = await this.prisma.qcChecklist.create({
        data: {
          ...data,
          invoiceId: dto.invoiceId,
        },
        include: { Checker: { select: { name: true } } },
      });

      let labelIds: string[] | undefined;
      if (result === QcResult.PASSED) {
        const generated = await this.invoicesService.generateLabelsAfterQcPassed(
          dto.invoiceId,
          user,
        );
        labelIds = generated.labelIds;
      }

      return this.toResponse({ ...saved, labelIds });
    } catch (err) {
      handlePrismaError(err, 'QcChecklist');
    }
  }

  async findByInvoiceId(
    invoiceId: string,
    user: UserRequest,
  ): Promise<QcChecklistResponseDto | null> {
    try {
      this.assertFactoryAccess(user);

      const qc = await this.prisma.qcChecklist.findUnique({
        where: { invoiceId },
        include: { Checker: { select: { name: true } } },
      });

      if (!qc) return null;

      if (
        user.role === Role.FACTORY &&
        user.companyId !== qc.companyId
      ) {
        throw new UnauthorizedException('Akses QC ditolak');
      }

      return this.toResponse(qc);
    } catch (err) {
      handlePrismaError(err, 'QcChecklist', invoiceId);
    }
  }

  async findAll(user: UserRequest): Promise<QcChecklistResponseDto[]> {
    try {
      this.assertFactoryAccess(user);

      const where =
        user.role === Role.SUPERADMIN
          ? {}
          : { companyId: user.companyId ?? undefined };

      const rows = await this.prisma.qcChecklist.findMany({
        where,
        include: { Checker: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      });

      return rows.map((r) => this.toResponse(r));
    } catch (err) {
      handlePrismaError(err, 'QcChecklist');
    }
  }

  async findPending(user: UserRequest): Promise<QcPendingInvoiceDto[]> {
    try {
      this.assertFactoryAccess(user);

      const companyFilter =
        user.role === Role.SUPERADMIN
          ? {}
          : { companyId: user.companyId ?? undefined };

      const invoices = await this.prisma.invoice.findMany({
        where: {
          ...companyFilter,
          status: LabelStatus.FACTORY_DONE,
        },
        include: {
          Product: { select: { id: true, name: true } },
          labels: { select: { id: true } },
          qcChecklist: { include: { Checker: { select: { name: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      });

      // Hanya invoice yang belum pernah di-QC (lolos & tidak lolos sudah masuk riwayat)
      return invoices
        .filter((inv) => !inv.qcChecklist)
        .map((inv) =>
          plainToInstance(QcPendingInvoiceDto, {
            invoiceId: inv.id,
            productId: inv.productId,
            productName: inv.Product.name,
            labelCount: inv.plannedLabelCount ?? inv.labels.length,
            status: inv.status,
            suggestedBatchNumber: extractBatchFromInvoiceId(inv.id),
            existingQc: null,
          }),
        );
    } catch (err) {
      handlePrismaError(err, 'QcChecklist');
    }
  }

  async assertInvoicePassedQc(invoiceId: string): Promise<void> {
    const qc = await this.prisma.qcChecklist.findUnique({
      where: { invoiceId },
    });
    if (!qc || qc.result !== QcResult.PASSED) {
      throw new BadRequestException(
        'Invoice harus lulus QC Checklist terlebih dahulu sebelum dapat dikirim ke distributor',
      );
    }
  }
}
