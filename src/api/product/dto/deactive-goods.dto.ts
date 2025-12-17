import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class DeactivateGoodsDto {
  @ApiPropertyOptional({
    type: Boolean,
    example: false,
    description: 'Deactivate goods',
  })
  @IsOptional()
  is_active: boolean;
}
