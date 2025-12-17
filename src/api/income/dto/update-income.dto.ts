import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateIncomeDto } from './create-income.dto';
import { IsOptional } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateIncomeDto extends PartialType(CreateIncomeDto) {
  @ApiPropertyOptional({
    type: Boolean,
    description: 'Status',
    example: false,
  })
  @IsOptional()
  is_active?: boolean;
}
