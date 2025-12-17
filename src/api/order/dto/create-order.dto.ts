import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { OrderStatus } from 'src/common/enum';

export class CreateOrderDto {
  @ApiProperty({
    type: String,
    description: 'Info of customer',
    example: 'Nurgaliev Islam Maratovich\n +998 90 000 00 01',
  })
  @IsString()
  @IsNotEmpty()
  customer: string;

  @ApiProperty({
    type: String,
    description: 'Status of order',
    enum: OrderStatus,
    isArray: true,
    example: [OrderStatus.ACTIVE, OrderStatus.DELIVERED, OrderStatus.CANCELED],
  })
  @IsEnum(OrderStatus)
  @IsNotEmpty()
  status: OrderStatus;

  @ApiProperty({
    type: String,
    description: 'Name of product',
    example: 'Tovuq',
  })
  @IsString()
  @IsNotEmpty()
  product: string;

  @ApiProperty({
    type: String,
    description: 'Count of product',
    example: '1200 pcs',
  })
  @IsString()
  @IsNotEmpty()
  count: string;

  @ApiProperty({
    type: Number,
    description: 'Price of products',
    example: 1200000,
  })
  @IsNumber()
  @IsNotEmpty()
  price: number;
}
