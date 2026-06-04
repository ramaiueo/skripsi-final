import { ApiResponseProperty } from '@nestjs/swagger';
import { CompanyType } from '@prisma/client';
import { Expose } from 'class-transformer';

export class SupplyChainPartnerDto {
  @Expose()
  linkId: string;

  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  companyType: CompanyType;
}

export class SupplyChainOverviewDto {
  @ApiResponseProperty()
  @Expose()
  companyId: string;

  @ApiResponseProperty()
  @Expose()
  companyName: string;

  @ApiResponseProperty({ enum: CompanyType })
  @Expose()
  companyType: CompanyType;

  @ApiResponseProperty({ enum: CompanyType })
  @Expose()
  expectedDownstreamType: CompanyType | null;

  @ApiResponseProperty({ type: [SupplyChainPartnerDto] })
  @Expose()
  downstream: SupplyChainPartnerDto[];

  @ApiResponseProperty({ type: [SupplyChainPartnerDto] })
  @Expose()
  upstream: SupplyChainPartnerDto[];
}
