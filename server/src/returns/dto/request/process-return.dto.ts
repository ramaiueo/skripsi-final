import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { VerifyReturnDto } from './verify-return.dto';

export class ProcessReturnDto extends VerifyReturnDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  declare notes?: string;
}
