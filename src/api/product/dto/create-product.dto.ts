import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({
    type: String,
    description: 'Name of product',
    example: 'Tovuq',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    description: 'Description of product',
    example: 'Qora tovuq',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    type: Array,
    description: 'Mahsulotning qoshimcha xususiyatlari',
    example: [
      {
        title: 'Tovuq',
        description: 'Mahsulot tavsifi',
      },
      {
        title: 'Tovuq qora',
        description: 'Faqat 1.2 kg ogirlikda',
      },
    ],
  })
  @IsNotEmpty()
  features: any[];

  @ApiProperty({
    type: String,
    example: 'Parrandachilik',
    description: 'Name of the product',
  })
  @IsNotEmpty()
  @IsString()
  product: string;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    example: 'a79f9f6a-dc32-4fcb-a3c1-8dabc1c51e9b',
    description: 'Category ID',
  })
  @IsNotEmpty()
  @IsUUID()
  category_id: string;

  @IsOptional()
  images: any;

  @IsOptional()
  is_active: boolean;
}
