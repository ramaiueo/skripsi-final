import { ApiResponseProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { QcResult } from '@prisma/client';

export class QcChecklistResponseDto {
  @Expose()
  @ApiResponseProperty()
  id: string;

  @Expose()
  @ApiResponseProperty()
  invoiceId: string;

  @Expose()
  @ApiResponseProperty()
  productName: string;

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
  weightOk: boolean;

  @Expose()
  @ApiResponseProperty()
  sealOk: boolean;

  @Expose()
  @ApiResponseProperty()
  labelOk: boolean;

  @Expose()
  @ApiResponseProperty({ enum: QcResult })
  result: QcResult;

  @Expose()
  @ApiResponseProperty()
  notes: string | null;

  @Expose()
  @ApiResponseProperty()
  checkedBy: string;

  @Expose()
  @ApiResponseProperty()
  checkerName?: string;

  @Expose()
  @ApiResponseProperty()
  companyId: string;

  @Expose()
  @ApiResponseProperty()
  createdAt: Date;

  @Expose()
  @ApiResponseProperty()
  updatedAt: Date;

  @Expose()
  @ApiResponseProperty({ type: [String] })
  labelIds?: string[];
}

export class QcPendingInvoiceDto {
  @Expose()
  @ApiResponseProperty()
  invoiceId: string;

  @Expose()
  @ApiResponseProperty()
  productId: number;

  @Expose()
  @ApiResponseProperty()
  productName: string;

  @Expose()
  @ApiResponseProperty()
  labelCount: number;

  @Expose()
  @ApiResponseProperty()
  status: string;

  @Expose()
  @ApiResponseProperty()
  suggestedBatchNumber: string;

  @Expose()
  @ApiResponseProperty({ type: QcChecklistResponseDto })
  existingQc?: QcChecklistResponseDto | null;
}
