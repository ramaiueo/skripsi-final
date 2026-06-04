import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class VerifyReturnDto {
  @ApiProperty({ description: 'Kode label hasil scan QR' })
  @IsString()
  scannedLabelId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
