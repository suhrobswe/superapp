import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class FeatureDto {
  @ApiProperty({
    type: String,
    example: 'Tovuq',
    description: 'Xususiyat nomi',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    type: String,
    example: 'Mahsulot tavsifi',
    description: 'Xususiyat tavsifi',
  })
  @IsString()
  @IsNotEmpty()
  description: string;
}
