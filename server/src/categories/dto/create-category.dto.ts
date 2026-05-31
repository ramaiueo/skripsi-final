import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Sepatu' })
  label: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    example: 'SHOES',
    description: 'Kode kategori (opsional, otomatis dari label)',
  })
  name?: string;
}
