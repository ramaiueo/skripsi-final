import { ApiResponseProperty } from '@nestjs/swagger';
import { ReturnReason, ReturnStatus } from '@prisma/client';
import { Expose, Type } from 'class-transformer';

export class ReturnHistoryResponseDto {
  @ApiResponseProperty()
  @Expose()
  id: string;

  @ApiResponseProperty()
  @Expose()
  handledBy: string;

  @ApiResponseProperty()
  @Expose()
  fromCompanyId: string;

  @ApiResponseProperty()
  @Expose()
  toCompanyId: string | null;

  @ApiResponseProperty()
  @Expose()
  notes: string | null;

  @ApiResponseProperty()
  @Expose()
  createdAt: Date;
}

export class ReturnResponseDto {
  @ApiResponseProperty()
  @Expose()
  id: string;

  @ApiResponseProperty()
  @Expose()
  labelId: string;

  @ApiResponseProperty()
  @Expose()
  initiatedBy: string;

  @ApiResponseProperty()
  @Expose()
  companyId: string;

  @ApiResponseProperty()
  @Expose()
  reason: ReturnReason;

  @ApiResponseProperty()
  @Expose()
  description: string | null;

  @ApiResponseProperty()
  @Expose()
  photoUrl: string | null;

  @ApiResponseProperty()
  @Expose()
  status: ReturnStatus;

  @ApiResponseProperty()
  @Expose()
  createdAt: Date;

  @ApiResponseProperty()
  @Expose()
  updatedAt: Date;

  @ApiResponseProperty()
  @Expose()
  productName?: string;

  @ApiResponseProperty()
  @Expose()
  companyName?: string;

  @ApiResponseProperty()
  @Expose()
  initiatorName?: string;

  @ApiResponseProperty({ type: [ReturnHistoryResponseDto] })
  @Expose()
  @Type(() => ReturnHistoryResponseDto)
  histories?: ReturnHistoryResponseDto[];
}

export class ReturnAnalyticsResponseDto {
  @ApiResponseProperty()
  @Expose()
  totalReturns: number;

  @ApiResponseProperty()
  @Expose()
  returnsByProduct: { productId: number; productName: string; count: number }[];

  @ApiResponseProperty()
  @Expose()
  returnsByReason: { reason: ReturnReason; count: number; percentage: number }[];

  @ApiResponseProperty()
  @Expose()
  returnsByMonth: { month: string; count: number }[];
}

export class UploadPhotoResponseDto {
  @ApiResponseProperty()
  @Expose()
  photoUrl: string;
}
