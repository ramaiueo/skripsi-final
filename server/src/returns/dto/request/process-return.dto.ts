import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ProcessReturnDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
