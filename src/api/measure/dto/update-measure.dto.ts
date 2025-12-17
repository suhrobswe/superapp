import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateMeasureDto } from './create-measure.dto';
import { IsOptional } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateMeasureDto extends PartialType(CreateMeasureDto) {
  @ApiPropertyOptional({
    type: String,
    description: 'Status of the measure',
    example: false,
  })
  @IsOptional()
  is_active?: string;
}
