import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreatePaymentTypeDto {
  @ApiProperty({
    type: String,
    description: 'Name of the payment type',
    example: 'cash',
  })
  @IsNotEmpty()
  @IsString()
  name: string;
}
