import { ApiResponseProperty } from '@nestjs/swagger';
import {
  ReturnHistoryAction,
  ReturnReason,
  ReturnResolution,
  ReturnStatus,
} from '@prisma/client';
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
  action: ReturnHistoryAction;

  @ApiResponseProperty()
  @Expose()
  scannedLabelId: string | null;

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
  resolution: ReturnResolution | null;

  @ApiResponseProperty()
  @Expose()
  replacementLabelId: string | null;

  @ApiResponseProperty()
  @Expose()
  replacementInvoiceId: string | null;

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

export class ReturnRoleNoteDto {
  @ApiResponseProperty()
  @Expose()
  role: string;

  @ApiResponseProperty()
  @Expose()
  roleLabel: string;

  @ApiResponseProperty()
  @Expose()
  action: string;

  @ApiResponseProperty()
  @Expose()
  notes: string | null;

  @ApiResponseProperty()
  @Expose()
  handlerName: string | null;

  @ApiResponseProperty()
  @Expose()
  createdAt: Date;
}

export class ReturnAttemptDetailDto {
  @ApiResponseProperty()
  @Expose()
  id: string;

  @ApiResponseProperty()
  @Expose()
  reason: ReturnReason;

  @ApiResponseProperty()
  @Expose()
  description: string | null;

  @ApiResponseProperty()
  @Expose()
  status: ReturnStatus;

  @ApiResponseProperty()
  @Expose()
  photoUrl: string | null;

  @ApiResponseProperty()
  @Expose()
  hasPhoto: boolean;

  @ApiResponseProperty()
  @Expose()
  createdAt: Date;

  @ApiResponseProperty()
  @Expose()
  retailCompanyName: string | null;

  @ApiResponseProperty()
  @Expose()
  initiatorName: string | null;

  @ApiResponseProperty({ type: [ReturnRoleNoteDto] })
  @Expose()
  @Type(() => ReturnRoleNoteDto)
  roleNotes: ReturnRoleNoteDto[];
}

export class ReturnCaseDetailDto {
  @ApiResponseProperty()
  @Expose()
  labelId: string;

  @ApiResponseProperty()
  @Expose()
  productId: number;

  @ApiResponseProperty()
  @Expose()
  productName: string;

  @ApiResponseProperty()
  @Expose()
  attemptCount: number;

  @ApiResponseProperty()
  @Expose()
  latestStatus: ReturnStatus;

  @ApiResponseProperty({ type: [ReturnAttemptDetailDto] })
  @Expose()
  @Type(() => ReturnAttemptDetailDto)
  attempts: ReturnAttemptDetailDto[];
}

export class ReturnAnalyticsResponseDto {
  @ApiResponseProperty()
  @Expose()
  totalUniqueLabels: number;

  @ApiResponseProperty()
  @Expose()
  totalAttempts: number;

  /** @deprecated gunakan totalUniqueLabels */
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

  @ApiResponseProperty({ type: [ReturnCaseDetailDto] })
  @Expose()
  @Type(() => ReturnCaseDetailDto)
  returnCases: ReturnCaseDetailDto[];
}

export class UploadPhotoResponseDto {
  @ApiResponseProperty()
  @Expose()
  photoUrl: string;
}
