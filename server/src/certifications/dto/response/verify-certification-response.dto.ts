import { ApiResponseProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { FileMetaDataResponse } from 'src/types/FileMeta.dto';

export class VerifyCertificationProductDto {
  @Expose()
  @ApiResponseProperty()
  id: number;

  @Expose()
  @ApiResponseProperty()
  name: string;

  @Expose()
  @ApiResponseProperty()
  description: string;
}

export class VerifyCertificationResponseDto {
  @Expose()
  @ApiResponseProperty()
  id: string;

  @Expose()
  @ApiResponseProperty()
  name: string;

  @Expose()
  @ApiResponseProperty()
  expired: Date;

  @Expose()
  @ApiResponseProperty()
  details: string;

  @Expose()
  @ApiResponseProperty({ type: [FileMetaDataResponse] })
  document: FileMetaDataResponse[];

  @Expose()
  @ApiResponseProperty()
  productId: number;

  @Expose()
  @ApiResponseProperty()
  isExpired: boolean;

  @Expose()
  @Type(() => VerifyCertificationProductDto)
  @ApiResponseProperty({ type: VerifyCertificationProductDto })
  product: VerifyCertificationProductDto;
}
