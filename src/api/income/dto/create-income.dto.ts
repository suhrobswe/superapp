import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';

export class CreateIncomeDto {
  @ApiProperty({
    type: String,
    description: 'Name of the product',
    example: 'Parrandachilik',
  })
  @IsNotEmpty()
  @IsString()
  product: string;

  @ApiProperty({
    type: String,
    description: 'Id of the goods',
    example: 'a7a61fcf-ed0f-4bc7-844f-dad3f65a82a9',
  })
  @IsNotEmpty()
  @IsString()
  goods_id: string;

  @ApiProperty({
    type: Number,
    description: 'Quantity',
    example: 120,
  })
  @IsNotEmpty()
  @IsNumber()
  quantity: number;

  @ApiProperty({
    type: Number,
    description: 'Price',
    example: 50000,
  })
  @IsNotEmpty()
  @IsNumber()
  price: number;

  @ApiProperty({
    type: String,
    description: 'Measure',
    example: 'Kg',
  })
  @IsNotEmpty()
  @IsString()
  measure: string;

  @ApiProperty({
    type: [String],
    description: 'Payment types',
    example: ['Cash', 'Card', 'Bank'],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  payment_types: string[];
}
