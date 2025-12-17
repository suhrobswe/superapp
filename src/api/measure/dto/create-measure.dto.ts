import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateMeasureDto {
  @ApiProperty({
    type: String,
    description: 'Name of the measure',
    example: 'kg',
  })
  @IsNotEmpty()
  @IsString()
  name: string;
}
