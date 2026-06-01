import { ApiResponseProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { LabelStatus, QcResult } from '@prisma/client';

export class CustomerBatchDto {
  @Expose()
  @ApiResponseProperty()
  batchNumber: string;

  @Expose()
  @ApiResponseProperty()
  productionDate: Date;

  @Expose()
  @ApiResponseProperty()
  expiredDate: Date;

  @Expose()
  @ApiResponseProperty()
  invoiceId: string;
}

export class CustomerQcDto {
  @Expose()
  @ApiResponseProperty({ enum: QcResult })
  result: QcResult;

  @Expose()
  @ApiResponseProperty()
  conditionNote: string;

  @Expose()
  @ApiResponseProperty()
  checkedAt: Date;
}

export class CustomerProductDto {
  @Expose()
  @ApiResponseProperty()
  id: number;

  @Expose()
  @ApiResponseProperty()
  name: string;

  @Expose()
  @ApiResponseProperty()
  description: string;

  @Expose()
  @ApiResponseProperty()
  factoryName: string;
}

export class CustomerTimelineItemDto {
  @Expose()
  @ApiResponseProperty()
  id: string;

  @Expose()
  @ApiResponseProperty()
  stageLabel: string;

  @Expose()
  @ApiResponseProperty()
  title: string;

  @Expose()
  @ApiResponseProperty()
  description: string;

  @Expose()
  @ApiResponseProperty()
  companyName: string;

  @Expose()
  @ApiResponseProperty()
  companyType: string;

  @Expose()
  @ApiResponseProperty()
  handlerName: string | null;

  @Expose()
  @ApiResponseProperty()
  occurredAt: Date;

  @Expose()
  @ApiResponseProperty()
  conditionNote: string;

  @Expose()
  @ApiResponseProperty()
  isReturnEvent: boolean;
}

export class CustomerJourneyResponseDto {
  @Expose()
  @ApiResponseProperty()
  labelId: string;

  @Expose()
  @ApiResponseProperty({ enum: LabelStatus })
  currentStatus: LabelStatus;

  @Expose()
  @ApiResponseProperty({ type: CustomerProductDto })
  @Type(() => CustomerProductDto)
  product: CustomerProductDto;

  @Expose()
  @ApiResponseProperty({ type: CustomerBatchDto })
  @Type(() => CustomerBatchDto)
  batch: CustomerBatchDto | null;

  @Expose()
  @ApiResponseProperty({ type: CustomerQcDto })
  @Type(() => CustomerQcDto)
  qc: CustomerQcDto | null;

  @Expose()
  @ApiResponseProperty({ type: [CustomerTimelineItemDto] })
  @Type(() => CustomerTimelineItemDto)
  timeline: CustomerTimelineItemDto[];
}
