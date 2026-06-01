import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';
import { QcResult } from '@prisma/client';

export class CreateQcChecklistDto {
  @ApiProperty()
  @IsString()
  invoiceId: string;

  @ApiProperty()
  @IsString()
  productName: string;

  @ApiProperty()
  @IsString()
  batchNumber: string;

  @ApiProperty()
  @IsDateString()
  productionDate: string;

  @ApiProperty()
  @IsDateString()
  expiredDate: string;

  @ApiProperty()
  @IsBoolean()
  weightOk: boolean;

  @ApiProperty()
  @IsBoolean()
  sealOk: boolean;

  @ApiProperty()
  @IsBoolean()
  labelOk: boolean;

  @ApiProperty({ enum: QcResult })
  @IsEnum(QcResult)
  result: QcResult;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
