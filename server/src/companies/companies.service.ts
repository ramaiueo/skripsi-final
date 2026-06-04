import { Injectable, NotFoundException } from '@nestjs/common';
import { CompanyType, Role } from '@prisma/client';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import {
  getDownstreamPartnerIds,
  getExpectedDownstreamType,
  upsertSupplyChainLink,
  validateSupplyChainLinkCreate,
} from './supply-chain-link.util';
import { CreateSupplyChainLinkDto } from './dto/request/supply-chain-link.dto';
import { SupplyChainOverviewDto } from './dto/response/supply-chain-response.dto';
import { CreateCompanyDto } from './dto/request/create-company.dto';
import { UpdateCompanyDto } from './dto/request/update-company.dto';
import { CreateCompanyResponseDto } from './dto/response/create-response.dto';
import { handlePrismaError } from 'src/common/utils/prisma-exception.util';
import { PrismaService } from 'src/prisma/prisma.service';
import { plainToInstance } from 'class-transformer';
import { CompanyFilterDto } from './dto/request/company-filter.dto';
import {
  GetAllCompanyResponseDto,
  GetCompanyResponseDto,
} from './dto/response/read-response.dto';
import { Prisma } from '@prisma/client';
import { UpdateCompanyResponseDto } from './dto/response/update-response.dto';
import { DeleteCompanyResponseDto } from './dto/response/delete-response.dto';

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}
  async create(
    createCompanyDto: CreateCompanyDto,
  ): Promise<CreateCompanyResponseDto> {
    const { name, companyType: type } = createCompanyDto;
    try {
      const company = await this.prisma.company.create({
        data: {
          name: name,
          type: type,
        },
      });

      return plainToInstance(CreateCompanyResponseDto, company);
    } catch (err) {
      handlePrismaError(err, 'Company');
    }
  }

  async findAll(
    filters: CompanyFilterDto,
    user?: UserRequest,
  ): Promise<GetAllCompanyResponseDto> {
    const {
      searchTerm,
      page = 1,
      limit,
      sortBy,
      sortOrder,
      companyType,
    } = filters;
    try {
      const where: Prisma.CompanyWhereInput = {
        type: companyType ?? undefined,
      };

      if (
        user?.companyId &&
        user.role !== Role.SUPERADMIN &&
        companyType
      ) {
        const partnerIds = await getDownstreamPartnerIds(
          this.prisma,
          user.companyId,
          companyType,
        );
        where.id = { in: partnerIds.length > 0 ? partnerIds : ['__none__'] };
      }

      // search term filter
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

      const orderBy: Prisma.CompanyOrderByWithRelationInput = {};
      if (sortBy && ['name'].includes(sortBy)) {
        orderBy[sortBy] = sortOrder === 'desc' ? 'desc' : 'asc';
      } else {
        orderBy.name = 'asc';
      }

      const [companies, total] = await Promise.all([
        this.prisma.company.findMany({
          where,
          skip: (page - 1) * (limit ?? 0),
          take: limit ?? undefined,
          orderBy,
        }),
        this.prisma.company.count({ where }),
      ]);
      return plainToInstance(GetAllCompanyResponseDto, {
        data: companies.map((c) =>
          plainToInstance(GetCompanyResponseDto, {
            ...c,
            companyType: c.type,
            type: undefined,
          }),
        ),
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / (limit ?? total)),
        },
      });
    } catch (err) {
      handlePrismaError(err, 'Company');
    }
  }

  async findOne(id: string): Promise<GetCompanyResponseDto> {
    try {
      const company = await this.prisma.company.findUnique({
        where: { id },
      });
      if (!company)
        throw new NotFoundException(`Company with ID ${id} not found`);
      return plainToInstance(GetCompanyResponseDto, {
        ...company,
        companyType: company.type,
        type: undefined,
      });
    } catch (err) {
      handlePrismaError(err, 'Company', id);
    }
  }

  async update(
    id: string,
    updateCompanyDto: UpdateCompanyDto,
  ): Promise<UpdateCompanyResponseDto> {
    try {
      const { name, companyType } = updateCompanyDto;
      const existingCompany = await this.findOne(id);
      if (!existingCompany)
        throw new NotFoundException(`Company with ID ${id} not found`);
      const updateData: Prisma.CompanyUpdateInput = {
        name: name ?? undefined,
        type: companyType ?? undefined,
      };
      const query = await this.prisma.company.update({
        where: { id },
        data: updateData,
      });
      return plainToInstance(UpdateCompanyResponseDto, query);
    } catch (err) {
      handlePrismaError(err, 'Company', id);
    }
  }

  async getSupplyChainOverview(
    companyId: string,
  ): Promise<SupplyChainOverviewDto> {
    try {
      const company = await this.prisma.company.findUnique({
        where: { id: companyId },
      });
      if (!company) {
        throw new NotFoundException(`Company with ID ${companyId} not found`);
      }

      const [downstreamLinks, upstreamLinks] = await Promise.all([
        this.prisma.supplyChainLink.findMany({
          where: { parentId: companyId },
          include: { Child: true },
          orderBy: { Child: { name: 'asc' } },
        }),
        this.prisma.supplyChainLink.findMany({
          where: { childId: companyId },
          include: { Parent: true },
          orderBy: { Parent: { name: 'asc' } },
        }),
      ]);

      return plainToInstance(SupplyChainOverviewDto, {
        companyId: company.id,
        companyName: company.name,
        companyType: company.type,
        expectedDownstreamType: getExpectedDownstreamType(company.type),
        downstream: downstreamLinks.map((l) => ({
          linkId: l.id,
          id: l.Child.id,
          name: l.Child.name,
          companyType: l.Child.type,
        })),
        upstream: upstreamLinks.map((l) => ({
          linkId: l.id,
          id: l.Parent.id,
          name: l.Parent.name,
          companyType: l.Parent.type,
        })),
      });
    } catch (err) {
      handlePrismaError(err, 'SupplyChainLink', companyId);
    }
  }

  async addSupplyChainLink(
    parentId: string,
    dto: CreateSupplyChainLinkDto,
  ): Promise<SupplyChainOverviewDto> {
    try {
      const childId = dto.childCompanyId.trim();
      await validateSupplyChainLinkCreate(this.prisma, parentId, childId);
      await upsertSupplyChainLink(this.prisma, parentId, childId);
      return this.getSupplyChainOverview(parentId);
    } catch (err) {
      handlePrismaError(err, 'SupplyChainLink', parentId);
    }
  }

  async removeSupplyChainLink(
    parentId: string,
    childId: string,
  ): Promise<SupplyChainOverviewDto> {
    try {
      const link = await this.prisma.supplyChainLink.findUnique({
        where: {
          parentId_childId: { parentId, childId },
        },
      });
      if (!link) {
        throw new NotFoundException(
          'Relasi rantai supply chain tidak ditemukan.',
        );
      }
      await this.prisma.supplyChainLink.delete({
        where: { id: link.id },
      });
      return this.getSupplyChainOverview(parentId);
    } catch (err) {
      handlePrismaError(err, 'SupplyChainLink', parentId);
    }
  }

  async remove(id: string): Promise<DeleteCompanyResponseDto> {
    try {
      const existingCompany = await this.findOne(id);
      if (!existingCompany)
        throw new NotFoundException(`Company with ID ${id} not found`);

      await this.prisma.user.deleteMany({
        where: { companyId: id },
      });

      const query = await this.prisma.company.delete({
        where: { id },
      });
      return plainToInstance(DeleteCompanyResponseDto, query);
    } catch (err) {
      handlePrismaError(err, 'Company', id);
    }
  }
}
