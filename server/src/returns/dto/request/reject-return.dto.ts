import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { VerifyReturnDto } from './verify-return.dto';

export class RejectReturnDto extends VerifyReturnDto {
  @ApiProperty()
  @IsString()
  declare notes: string;
}
