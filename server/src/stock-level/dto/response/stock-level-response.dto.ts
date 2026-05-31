import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class StockLevelItemDto {
  @Expose()
  @ApiProperty()
  id: string;

  @Expose()
  @ApiProperty()
  companyId: string;

  @Expose()
  @ApiProperty()
  productId: number;

  @Expose()
  @ApiProperty()
  quantity: number;

  @Expose()
  @ApiProperty()
  minimumStock: number;

  @Expose()
  @ApiPropertyOptional()
  maximumStock?: number | null;

  @Expose()
  @ApiProperty()
  updatedAt: Date;

  @Expose()
  @ApiPropertyOptional()
  productName?: string;

  @Expose()
  @ApiPropertyOptional()
  companyName?: string;

  @Expose()
  @ApiProperty({ enum: ['aman', 'menipis', 'kritis'] })
  status: 'aman' | 'menipis' | 'kritis';
}

export class StockHistoryItemDto {
  @Expose()
  @ApiProperty()
  id: string;

  @Expose()
  @ApiProperty()
  companyId: string;

  @Expose()
  @ApiProperty()
  productId: number;

  @Expose()
  @ApiProperty()
  changeAmount: number;

  @Expose()
  @ApiProperty()
  quantityAfter: number;

  @Expose()
  @ApiProperty()
  reason: string;

  @Expose()
  @ApiPropertyOptional()
  labelId?: string | null;

  @Expose()
  @ApiPropertyOptional()
  trackingId?: string | null;

  @Expose()
  @ApiProperty()
  createdAt: Date;

  @Expose()
  @ApiPropertyOptional()
  productName?: string;
}

export class GetAllStockLevelResponseDto {
  @Expose()
  @Type(() => StockLevelItemDto)
  @ApiProperty({ type: [StockLevelItemDto] })
  data: StockLevelItemDto[];
}

export class GetStockHistoryResponseDto {
  @Expose()
  @Type(() => StockHistoryItemDto)
  @ApiProperty({ type: [StockHistoryItemDto] })
  data: StockHistoryItemDto[];
}

export class SyncStockFromLabelsResponseDto {
  @Expose()
  @ApiProperty()
  companyId: string;

  @Expose()
  @ApiProperty()
  totalLabelsCounted: number;

  @Expose()
  @ApiProperty()
  productsUpdated: number;

  @Expose()
  @Type(() => StockLevelItemDto)
  @ApiProperty({ type: [StockLevelItemDto] })
  data: StockLevelItemDto[];
}
