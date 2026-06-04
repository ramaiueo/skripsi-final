import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateSupplyChainLinkDto {
  @ApiProperty({ description: 'ID perusahaan mitra (anak dalam rantai)' })
  @IsString()
  childCompanyId: string;
}
