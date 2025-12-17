import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateCatalogueDto {
  @ApiProperty({
    type: Boolean,
    description: 'Status of catalogue',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active: boolean;
}
