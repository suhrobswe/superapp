import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePlatformDto {
  @IsOptional()
  icon: string;

  @ApiProperty({
    type: String,
    description: 'Name of platform',
    example: 'Parrandachilik',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    description: 'Route of platform',
    example: 'https://parrandachilik.uz',
  })
  @IsNotEmpty()
  @IsString()
  route: string;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Status of product',
    example: true,
  })
  @IsOptional()
  is_active: boolean;
}
