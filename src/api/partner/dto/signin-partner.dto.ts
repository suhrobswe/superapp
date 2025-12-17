import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SigninPartnerDto {
  @ApiProperty({
    type: String,
    description: 'Phone number of partner',
    example: '+998901234567',
  })
  @IsNotEmpty()
  @IsString()
  phone_number: string;

  @ApiProperty({
    type: String,
    description: 'Password of partner',
    example: 'Partner123!',
  })
  @IsNotEmpty()
  @IsString()
  password: string;
}
