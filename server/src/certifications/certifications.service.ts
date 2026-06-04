import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCertificationDto } from './dto/request/create-certification.dto';
import { UpdateCertificationDto } from './dto/request/update-certification.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { handlePrismaError } from 'src/common/utils/prisma-exception.util';
import { plainToInstance } from 'class-transformer';
import { CreateCertificationResponseDto } from './dto/response/create-response.dto';
import { generateCertificatePdf } from './certificate-pdf.generator';
import { saveCertificatePdf } from './certificate-document.util';
import {
  GetAllCertificationResponseDto,
  GetCertificationResponseDto,
} from './dto/response/read-response.dto';
import { CertificationFilterDto } from './dto/request/certification-filter.dto';
import { Prisma } from '@prisma/client';
import { meta } from 'src/types/meta.dto';
import { UpdateCertificationResponseDto } from './dto/response/update-response.dto';
import { deleteFileArray } from 'src/utils/fileHelper';
import { DeleteCertificationResponseDto } from './dto/response/delete-response.dto';
import { VerifyCertificationResponseDto } from './dto/response/verify-certification-response.dto';

@Injectable()
export class CertificationsService {
  constructor(private readonly prisma: PrismaService) {}
  async create(
    createCertificationDto: CreateCertificationDto,
    filesMeta: { certificateMeta: any[] },
  ): Promise<CreateCertificationResponseDto> {
    const uploadedMeta = filesMeta.certificateMeta ?? [];
    const { name, expired, details, productId } = createCertificationDto;
    try {
      const product = await this.prisma.product.findUnique({
        where: { id: productId },
      });
      if (!product) {
        throw new BadRequestException(
          `Product with id ${productId} not found`,
        );
      }

      const certificate = await this.prisma.certification.create({
        data: {
          name: name,
          expired: new Date(expired),
          details: details,
          productId: productId,
          document: [],
        },
      });

      let documentMeta = uploadedMeta;

      if (documentMeta.length === 0) {
        const issuedAt = new Date();
        const pdfBuffer = await generateCertificatePdf({
          id: certificate.id,
          name,
          details,
          expired: new Date(expired),
          issuedAt,
          product: {
            name: product.name,
            description: product.description,
          },
        });
        const saved = await saveCertificatePdf(
          certificate.id,
          name,
          pdfBuffer,
        );
        documentMeta = [saved];
      }

      const updated = await this.prisma.certification.update({
        where: { id: certificate.id },
        data: { document: documentMeta },
      });

      return plainToInstance(CreateCertificationResponseDto, updated);
    } catch (err) {
      handlePrismaError(err, 'Certificate');
    }
  }

  async findAll(
    filters: CertificationFilterDto,
  ): Promise<GetAllCertificationResponseDto> {
    const {
      searchTerm,
      expired,
      productId,
      page = 1,
      limit,
      sortBy,
      sortOrder,
    } = filters;
    try {
      const where: Prisma.CertificationWhereInput = {};
      // Category filter
      if (expired !== undefined && expired !== null) {
        where.expired = { gte: new Date(expired) };
      }

      // Search term filter
      if (
        searchTerm !== undefined &&
        searchTerm !== null &&
        searchTerm.trim() !== ''
      ) {
        const searchValue = searchTerm.trim();
        where.OR = [
          {
            name: {
              contains: searchValue,
              mode: 'insensitive',
            },
          },
          {
            id: {
              contains: searchValue,
              mode: 'insensitive',
            },
          },
        ];
      }
      // ProductId filter
      if (productId !== undefined && productId !== null) {
        where.productId = productId;
      }

      const orderBy: Prisma.ProductOrderByWithRelationInput = {};
      if (
        sortBy &&
        ['name', 'productId', 'price', 'companyId'].includes(sortBy)
      ) {
        orderBy[sortBy] = sortOrder === 'desc' ? 'desc' : 'asc';
      } else {
        orderBy.name = 'asc';
      }
      const [certificates, total] = await Promise.all([
        this.prisma.certification.findMany({
          where,
          skip: (page - 1) * (limit ?? 0),
          take: limit ?? undefined,
          orderBy,
        }),
        this.prisma.certification.count({ where }),
      ]);
      const meta: meta = {
        page,
        limit: limit ?? 0,
        total,
        totalPages: Math.ceil(total / (limit ?? total)),
      };

      return plainToInstance(GetAllCertificationResponseDto, {
        data: certificates.map((p) =>
          plainToInstance(GetCertificationResponseDto, p),
        ),
        meta,
      });
    } catch (err) {
      handlePrismaError(err, 'Certification');
    }
  }

  async findOne(id: string): Promise<GetCertificationResponseDto> {
    try {
      const certificate = await this.prisma.certification.findUnique({
        where: { id },
      });
      if (!certificate) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }
      return plainToInstance(GetCertificationResponseDto, certificate);
    } catch (err) {
      handlePrismaError(err, 'Certification', id);
    }
  }

  async verifyForPublic(
    id: string,
  ): Promise<VerifyCertificationResponseDto> {
    try {
      const certificate = await this.prisma.certification.findUnique({
        where: { id: id.trim() },
        include: {
          Product: {
            select: { id: true, name: true, description: true },
          },
        },
      });
      if (!certificate) {
        throw new NotFoundException(`Certification with ID ${id} not found`);
      }

      const expiredAt = new Date(certificate.expired);
      return plainToInstance(VerifyCertificationResponseDto, {
        id: certificate.id,
        name: certificate.name,
        expired: certificate.expired,
        details: certificate.details,
        document: certificate.document,
        productId: certificate.productId,
        isExpired: expiredAt < new Date(),
        product: certificate.Product,
      });
    } catch (err) {
      handlePrismaError(err, 'Certification', id);
    }
  }

  async findCertificates(id: number): Promise<GetCertificationResponseDto[]> {
    try {
      const certificate = await this.prisma.certification.findMany({
        where: { productId: id },
      });
      if (!certificate) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }
      return plainToInstance(GetCertificationResponseDto, certificate);
    } catch (err) {
      handlePrismaError(err, 'Certification', id);
    }
  }

  async update(
    id: string,
    updateCertificationDto: UpdateCertificationDto,
    options?: { replaceCert?: boolean },
    filesMeta?: { certificateMeta: any[] },
  ): Promise<UpdateCertificationResponseDto> {
    try {
      const { name, expired, details, productId } = updateCertificationDto;
      const existingCert = await this.findOne(id);
      if (!existingCert) {
        throw new NotFoundException(`Certification with ID ${id} not found`);
      }

      const uploadedMeta = filesMeta?.certificateMeta ?? [];

      if (uploadedMeta.length > 0) {
        if (existingCert.document && options?.replaceCert) {
          await Promise.all(
            existingCert.document.map(async (cert) => {
              if (cert) {
                await deleteFileArray([cert], 'certificationDoc');
              }
            }),
          );
        }
      }

      const updateData: Prisma.CertificationUpdateInput = {
        name: name ?? undefined,
        details: details ?? undefined,
        expired: expired ? new Date(expired) : undefined,
        ...(productId != null
          ? { Product: { connect: { id: productId } } }
          : {}),
        document: uploadedMeta.length > 0 ? uploadedMeta : undefined,
      };

      let updated = await this.prisma.certification.update({
        where: { id },
        data: updateData,
      });

      if (uploadedMeta.length === 0) {
        const product = await this.prisma.product.findUnique({
          where: { id: updated.productId },
        });
        if (product) {
          if (existingCert.document?.length) {
            await deleteFileArray(existingCert.document, 'certificationDoc');
          }
          const pdfBuffer = await generateCertificatePdf({
            id: updated.id,
            name: updated.name,
            details: updated.details,
            expired: updated.expired,
            issuedAt: new Date(),
            product: {
              name: product.name,
              description: product.description,
            },
          });
          const saved = await saveCertificatePdf(
            updated.id,
            updated.name,
            pdfBuffer,
          );
          updated = await this.prisma.certification.update({
            where: { id },
            data: { document: [saved] },
          });
        }
      }

      return plainToInstance(UpdateCertificationResponseDto, updated);
    } catch (err) {
      handlePrismaError(err, 'Certification', id);
    }
  }

  async remove(id: string): Promise<DeleteCertificationResponseDto> {
    try {
      const certificate = await this.findOne(id);
      if (!certificate)
        throw new NotFoundException(`Certificate ${id} not found`);
      await Promise.all([
        deleteFileArray(certificate.document, 'certificateDoc'),
      ]);
      const query = await this.prisma.certification.delete({
        where: { id },
      });
      return plainToInstance(DeleteCertificationResponseDto, query);
    } catch (err) {
      handlePrismaError(err, 'Certification', id);
    }
  }
}
