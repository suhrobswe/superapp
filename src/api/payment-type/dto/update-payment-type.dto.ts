import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreatePaymentTypeDto } from './create-payment-type.dto';
import { IsOptional } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class UpdatePaymentTypeDto extends PartialType(CreatePaymentTypeDto) {
  @ApiPropertyOptional({
    type: String,
    description: 'Status of the payment type',
    example: false,
  })
  @IsOptional()
  is_active?: string;
}
