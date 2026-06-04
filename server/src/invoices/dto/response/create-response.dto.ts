import { ApiResponseProperty } from '@nestjs/swagger';
import { LabelStatus } from '@prisma/client';
import { Expose } from 'class-transformer';

export class CreateInvoiceResponseDto {
  @ApiResponseProperty()
  @Expose()
  id: string;

  @ApiResponseProperty()
  @Expose()
  PICIds: string[];

  @ApiResponseProperty()
  @Expose()
  labelIds: string[];

  @ApiResponseProperty()
  @Expose()
  productId: number;

  @ApiResponseProperty({ enum: LabelStatus })
  @Expose()
  status: LabelStatus;

  @ApiResponseProperty()
  @Expose()
  companyId: string;

  @ApiResponseProperty()
  @Expose()
  currentCompanyId: string;

  @ApiResponseProperty()
  @Expose()
  nextCompanyId: string;

  @ApiResponseProperty()
  @Expose()
  createdAt: Date;

  @ApiResponseProperty()
  @Expose()
  updatedAt: Date;
}
