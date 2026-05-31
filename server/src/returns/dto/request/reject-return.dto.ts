import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RejectReturnDto {
  @ApiProperty()
  @IsString()
  notes: string;
}
