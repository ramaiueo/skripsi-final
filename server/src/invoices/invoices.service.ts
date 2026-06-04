import {
  Injectable,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateInvoiceDto } from './dto/request/create-invoice.dto';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CompanyType,
  LabelStatus,
  Prisma,
  QcResult,
  Role,
  TrackStatus,
} from '@prisma/client'; // Make sure to import enums from Prisma
import { CreateInvoiceResponseDto } from './dto/response/create-response.dto';
import { handlePrismaError } from 'src/common/utils/prisma-exception.util';
import { plainToInstance } from 'class-transformer';
import { InvoiceFilterDto } from './dto/request/invoice-filter.dto';
import { UpdateInvoiceDto } from './dto/request/update-invoice.dto';
import { resolveTrackingTitleDescription } from '../tracking/tracking-copy.util';
import {
  GetAllInvoiceResponseDto,
  GetInvoiceResponseDto,
} from './dto/response/read-response.dto';
import { DeleteInvoiceResponseDto } from './dto/response/delete-response.dto';
import {
  generateInvoicePdf,
  InvoicePdfData,
} from './invoice-pdf.generator';
import { StockLevelService } from 'src/stock-level/stock-level.service';
import { QcChecklistService } from 'src/qc-checklist/qc-checklist.service';
import { assertSupplyChainPartner } from 'src/companies/supply-chain-link.util';

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stockLevelService: StockLevelService,
    private readonly qcChecklistService: QcChecklistService,
  ) {}
  create(
    createInvoiceDto: CreateInvoiceDto,
    user: UserRequest,
  ): Promise<CreateInvoiceResponseDto> {
    try {
      const { totalLabel, productId, title, description } = createInvoiceDto;
      const { id: userId } = user;

      if (totalLabel <= 0) {
        throw new BadRequestException('totalLabel must be at least 1');
      }

      // if (!Array.isArray(PICIds) || PICIds.length === 0) {
      //   throw new BadRequestException(
      //     'At least one PIC (Person in Charge) is required',
      //   );
      // }

      const query = this.prisma.$transaction(async (tx) => {
        // 1. Fetch product with company
        const product = await tx.product.findUnique({
          where: { id: productId },
        });

        if (!product) {
          throw new BadRequestException(
            `Product with id ${productId} not found`,
          );
        }

        if (
          user.companyId !== product.companyId &&
          user.role !== Role.SUPERADMIN
        ) {
          throw new UnauthorizedException(
            `User is not permitted to create invoices of other companies.`,
          );
        }

        // 2. Sanitize product name for use in label ID
        const cleanProductName = product.name
          .replace(/[^a-zA-Z0-9\s]/g, '') // remove special chars
          .replace(/\s+/g, '-') // spaces → single hyphen
          .replace(/-+/g, '-')
          .trim();

        // 3. Count existing invoices for this product → generate invoice ID
        const invoiceCount = await tx.invoice.count({
          where: { productId },
        });
        const globalCount = await tx.invoice.count();
        const invoiceNumber = invoiceCount + 1; // PRODUCT BATCH
        const invoiceGlobalNum = globalCount + 1; // INVOICE GLOBAL COUNT
        const invoiceId = `INVOICE-${invoiceGlobalNum}-${cleanProductName}-${String(invoiceNumber).padStart(3, '0')}`; // e.g., INVOICE-001
        const defStatus = LabelStatus.FACTORY_DONE;

        if (!cleanProductName) {
          throw new BadRequestException(
            'Product name must contain valid characters for label generation',
          );
        }

        const nextCompanyId = createInvoiceDto.nextCompanyId?.trim();
        if (!nextCompanyId) {
          throw new BadRequestException(
            'Distributor tujuan wajib dipilih dari rantai mitra pabrik.',
          );
        }
        if (user.companyId) {
          await assertSupplyChainPartner(
            this.prisma,
            user.companyId,
            nextCompanyId,
          );
        }

        // 5. Create Invoice (QR label digenerate setelah lolos QC)
        const invoice = await tx.invoice.create({
          data: {
            id: invoiceId,
            productId: productId,
            status: defStatus,
            qrCode: {}, // placeholder doang
            companyId: user.companyId,
            nextCompanyId,
            plannedLabelCount: totalLabel,
            printTitle: title,
            printDescription: description,
          },
        });

        // 6. Create InvoicePIC relationships
        // await Promise.all(
        //   PICIds.map((userId) =>
        //     tx.invoicePIC.create({
        //       data: {
        //         userId,
        //         invoiceId,
        //       },
        //     }),
        //   ),
        // );
        await tx.invoicePIC.create({
          data: {
            userId,
            invoiceId,
          },
        });

        const result = await tx.invoice.findUnique({
          where: { id: invoice.id },
          include: {
            labels: { select: { id: true } },
            PICs: { select: { userId: true } },
          },
        });

        return plainToInstance(CreateInvoiceResponseDto, {
          ...result,
          labelIds: result?.labels.map((l) => l.id),
          PICIds: result?.PICs.map((p) => p.userId),
          labels: undefined,
          PICs: undefined,
        });
      });

      return query;
    } catch (err) {
      handlePrismaError(err, 'Invoice');
    }
  }

  async generateLabelsAfterQcPassed(
    invoiceId: string,
    user: UserRequest,
  ): Promise<{ id: string; labelIds: string[] }> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const invoice = await tx.invoice.findUnique({
          where: { id: invoiceId },
          include: {
            labels: { select: { id: true } },
            qcChecklist: true,
            Product: true,
          },
        });

        if (!invoice) {
          throw new NotFoundException(`Invoice with ID ${invoiceId} not found`);
        }

        if (
          user.role !== Role.SUPERADMIN &&
          user.companyId !== invoice.companyId
        ) {
          throw new UnauthorizedException(
            'User is not permitted to generate labels for this invoice.',
          );
        }

        if (
          !invoice.qcChecklist ||
          invoice.qcChecklist.result !== QcResult.PASSED
        ) {
          throw new BadRequestException(
            'Invoice harus lulus QC Checklist sebelum QR label dapat digenerate',
          );
        }

        if (invoice.labels.length > 0) {
          return {
            id: invoice.id,
            labelIds: invoice.labels.map((l) => l.id),
          };
        }

        const totalLabel = invoice.plannedLabelCount ?? 0;
        if (totalLabel <= 0) {
          throw new BadRequestException(
            'Jumlah label rencana tidak valid pada invoice ini',
          );
        }

        const defStatus = LabelStatus.FACTORY_DONE;
        const title =
          invoice.printTitle?.trim() ||
          `Label for ${invoice.Product.name}`;
        const description =
          invoice.printDescription?.trim() ||
          `Generated ${totalLabel} labels after QC for ${invoice.Product.name}`;

        for (let i = 1; i <= totalLabel; i++) {
          const seq = String(i).padStart(4, '0');
          const labelId = `${invoiceId}-${seq}`;

          await tx.label.create({
            data: {
              id: labelId,
              qrCode: {},
              status: defStatus,
              productId: invoice.productId,
              invoiceId,
            },
          });

          await tx.tracking.create({
            data: {
              userId: user.id,
              companyType: CompanyType.FACTORY,
              title,
              description,
              status: TrackStatus.FACTORY_DONE,
              labelId,
              companyId: invoice.companyId,
            },
          });
        }

        await this.stockLevelService.incrementOnLabelGeneration(tx, {
          companyId: invoice.companyId,
          productId: invoice.productId,
          amount: totalLabel,
          invoiceId,
        });

        const labelIds = Array.from({ length: totalLabel }, (_, i) => {
          const seq = String(i + 1).padStart(4, '0');
          return `${invoiceId}-${seq}`;
        });

        return { id: invoiceId, labelIds };
      });
    } catch (err) {
      handlePrismaError(err, 'Invoice', invoiceId);
    }
  }

  async findAll(
    filters: InvoiceFilterDto,
    user: UserRequest,
  ): Promise<GetAllInvoiceResponseDto> {
    try {
      const { productId, page = 1, limit, sortBy, sortOrder } = filters;
      const where: Prisma.InvoiceWhereInput = {
        productId: productId ?? undefined,
        // Product: {
        //   companyId:
        //     user.role === Role.SUPERADMIN
        //       ? undefined
        //       : user.role === Role.DISTRIBUTOR
        //         ? undefined
        //         : user.role === Role.AGENT
        //           ? undefined
        //           : user.role === Role.RETAIL
        //             ? undefined
        //             : user.companyId,
        // },
      };
      const orderBy: Prisma.InvoiceOrderByWithRelationInput = {};
      if (sortBy && ['productId', 'createdAt'].includes(sortBy)) {
        orderBy[sortBy] = sortOrder === 'desc' ? 'desc' : 'asc';
      } else {
        orderBy.productId = 'asc';
      }

      const [invoices, total] = await Promise.all([
        this.prisma.invoice.findMany({
          where,
          skip: (page - 1) * (limit ?? 0),
          take: limit ?? undefined,
          include: {
            labels: { select: { id: true } },
            PICs: { select: { userId: true } },
          },
          orderBy,
        }),
        this.prisma.invoice.count({ where }),
      ]);
      return plainToInstance(GetAllInvoiceResponseDto, {
        data: invoices.map((i) =>
          plainToInstance(GetInvoiceResponseDto, {
            ...i,
            labelIds: i.labels.map((l) => l.id),
            labels: undefined,
            PICIds: i.PICs.map((p) => p.userId),
            PICs: undefined,
          }),
        ),
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / (limit ?? total)),
        },
      });
    } catch (err) {
      handlePrismaError(err, 'Invoice');
    }
  }

  async exportToPdf(id: string, _user: UserRequest): Promise<Buffer> {
    try {
      const invoice = await this.prisma.invoice.findUnique({
        where: { id },
        include: {
          Product: true,
          Company: true,
          nextCompany: true,
          labels: { select: { id: true } },
        },
      });

      if (!invoice) {
        throw new NotFoundException(`Invoice with ID ${id} not found`);
      }

      if (invoice.labels.length === 0) {
        throw new BadRequestException(
          'QR label belum digenerate. Lolos QC Checklist terlebih dahulu.',
        );
      }

      await this.qcChecklistService.assertInvoicePassedQc(id);

      const pdfData: InvoicePdfData = {
        id: invoice.id,
        status: invoice.status,
        createdAt: invoice.createdAt,
        product: {
          name: invoice.Product.name,
          description: invoice.Product.description,
          price: invoice.Product.price,
        },
        sender: {
          name: invoice.Company.name,
          type: invoice.Company.type,
        },
        receiver: invoice.nextCompany
          ? {
              name: invoice.nextCompany.name,
              type: invoice.nextCompany.type,
            }
          : null,
        quantity: invoice.labels.length,
        labelIds: invoice.labels.map((l) => l.id),
      };

      return await generateInvoicePdf(pdfData);
    } catch (err) {
      handlePrismaError(err, 'Invoice', id);
    }
  }

  async findOne(id: string, user: UserRequest): Promise<GetInvoiceResponseDto> {
    try {
      const normalizedId = id.trim();
      const invoice = await this.prisma.invoice.findUnique({
        where: { id: normalizedId },
        include: {
          labels: { select: { id: true } },
          PICs: { include: { User: { select: { companyId: true } } } },
        },
      });

      if (!invoice)
        throw new NotFoundException(`Invoice with ID ${id} not found`);
      // console.log(invoice.PICs.map((pic) => pic.User.companyId));

      return plainToInstance(GetInvoiceResponseDto, {
        ...invoice,
        labelIds: invoice.labels.map((l) => l.id),
        PICIds: invoice.PICs.map((p) => p.userId),
        PICs: undefined,
        labels: undefined,
        Product: undefined,
      });
    } catch (err) {
      handlePrismaError(err, 'Invoice', id);
    }
  }

  async update(
    id: string,
    updateInvoiceDto: UpdateInvoiceDto,
    user: UserRequest,
  ): Promise<UpdateInvoiceDto> {
    try {
      const normalizedId = id.trim();
      const invoice = await this.findOne(normalizedId, user);

      if (!invoice)
        throw new NotFoundException(`Invoice with ID ${id} not found`);

      // const userData = await this.prisma.user.findUnique({
      //   where: { id: userId },
      // });
      // if (!userData)
      //   throw new NotFoundException(`User with ID ${userId} not found`);
      const product = await this.prisma.product.findUnique({
        where: { id: invoice.productId },
      });
      // if (
      //   user.companyId !== product?.companyId &&
      //   user.companyId !== invoice.nextCompanyId
      // ) {
      //   throw new UnauthorizedException(
      //     `User is not permitted to update other company's invoice`,
      //   );
      // }
      const companyData = await this.prisma.company.findUnique({
        where: { id: user.companyId },
      });
      if (!companyData)
        throw new NotFoundException(
          `Company with ID ${user.companyId} not found`,
        );

      // Prevent updating to PURCHASED_BY_CUSTOMER
      if (updateInvoiceDto.status === LabelStatus.PURCHASED_BY_CUSTOMER) {
        throw new UnauthorizedException(`Updating to this status is forbidden`);
      }

      if (
        updateInvoiceDto.status === LabelStatus.WAITING_DISTRIBUTOR &&
        invoice.status === LabelStatus.FACTORY_DONE
      ) {
        await this.qcChecklistService.assertInvoicePassedQc(normalizedId);
      }

      const statusesRequiringNextCompany = new Set<LabelStatus>([
        LabelStatus.DISTRIBUTOR_ACCEPTED,
        LabelStatus.AGENT_ACCEPTED,
        LabelStatus.WAITING_AGENT,
        LabelStatus.WAITING_RETAIL,
      ]);
      const requiresNextCompany = statusesRequiringNextCompany.has(
        updateInvoiceDto.status,
      );

      const hasNextInDto =
        updateInvoiceDto.nextCompanyId !== undefined &&
        updateInvoiceDto.nextCompanyId !== null;

      const nextCompanyId = hasNextInDto
        ? updateInvoiceDto.nextCompanyId!.trim() || null
        : (requiresNextCompany ? (invoice.nextCompanyId ?? null) : null);

      if (requiresNextCompany && !nextCompanyId) {
        throw new BadRequestException(
          'Perusahaan tujuan wajib dipilih (agen/retail penerima berikutnya).',
        );
      }

      const nextCompanyIdForUpdate = hasNextInDto
        ? nextCompanyId
        : requiresNextCompany
          ? nextCompanyId
          : undefined;

      if (nextCompanyId && user.companyId) {
        await assertSupplyChainPartner(
          this.prisma,
          user.companyId,
          nextCompanyId,
        );
      }

      // 1. Validate role + status permission
      if (
        (updateInvoiceDto.status === LabelStatus.DISTRIBUTOR_ACCEPTED &&
          user.role !== Role.DISTRIBUTOR) ||
        (updateInvoiceDto.status === LabelStatus.AGENT_ACCEPTED &&
          user.role !== Role.AGENT) ||
        (updateInvoiceDto.status === LabelStatus.RETAIL_ACCEPTED &&
          user.role !== Role.RETAIL)
      ) {
        throw new UnauthorizedException(
          `${user.role} is forbidden to update status to ${updateInvoiceDto.status}`,
        );
      }

      // 2. Only create tracking for these 3 statuses (and we know they're valid now)
      let status: TrackStatus | undefined;
      if (
        updateInvoiceDto.status === LabelStatus.DISTRIBUTOR_ACCEPTED ||
        updateInvoiceDto.status === LabelStatus.AGENT_ACCEPTED ||
        updateInvoiceDto.status === LabelStatus.RETAIL_ACCEPTED
      ) {
        // Safe cast: these values exist in both enums with same name
        status = updateInvoiceDto.status as TrackStatus;
      }
      const updated = await this.prisma.$transaction(async (tx) => {
        if (
          updateInvoiceDto.status === LabelStatus.DISTRIBUTOR_ACCEPTED &&
          product
        ) {
          await this.stockLevelService.ensureFactoryStockForInvoiceAccept(
            tx,
            product.companyId,
            invoice.productId,
            invoice.labelIds.length,
          );
        }

        const updateQuery = await tx.invoice.update({
          where: { id: normalizedId },
          data: {
            status: updateInvoiceDto.status,
            companyId: user.companyId,
            ...(nextCompanyIdForUpdate !== undefined
              ? { nextCompanyId: nextCompanyIdForUpdate }
              : {}),
          },
        });

        await Promise.all(
          invoice.labelIds.map(async (label) =>
            tx.label.update({
              where: { id: label },
              data: { status: updateInvoiceDto.status },
            }),
          ),
        );

        const factoryNote =
          updateInvoiceDto.status === LabelStatus.WAITING_DISTRIBUTOR &&
          (updateInvoiceDto.title?.trim() || updateInvoiceDto.description?.trim());

        if (status || factoryNote) {
          const trackStatus = status ?? TrackStatus.FACTORY_DONE;
          const { title, description } = resolveTrackingTitleDescription(
            trackStatus,
            { name: companyData.name, type: companyData.type },
            {
              title: updateInvoiceDto.title,
              description: updateInvoiceDto.description,
            },
          );

          for (const label of invoice.labelIds) {
            const tracking = await tx.tracking.create({
              data: {
                userId: user.id,
                companyType: companyData.type,
                title,
                description,
                status: trackStatus,
                labelId: label,
                companyId: user.companyId,
              },
            });

            if (updateInvoiceDto.status && status) {
              await this.stockLevelService.applyStockForTrackingStatus(tx, {
                labelId: label,
                newStatus: updateInvoiceDto.status,
                receiverCompanyId: user.companyId,
                trackingId: tracking.id,
              });
            }
          }
        }

        return updateQuery;
      });
      return plainToInstance(UpdateInvoiceDto, updated);
    } catch (err) {
      handlePrismaError(err, 'Invoice', id);
    }
  }

  async remove(
    id: string,
    user: UserRequest,
  ): Promise<DeleteInvoiceResponseDto> {
    try {
      const existingInvoice = await this.findOne(id, user);
      if (!existingInvoice)
        throw new NotFoundException(`Invoice with ID ${id} not found`);
      const product = await this.prisma.product.findUnique({
        where: { id: existingInvoice.productId },
      });
      if (user.companyId !== product?.companyId) {
        throw new UnauthorizedException(
          `User is not permitted to delete other company's invoice`,
        );
      }
      const query = await this.prisma.invoice.delete({ where: { id } });
      return plainToInstance(DeleteInvoiceResponseDto, query);
    } catch (err) {
      handlePrismaError(err, 'Invoice', id);
    }
  }
}
