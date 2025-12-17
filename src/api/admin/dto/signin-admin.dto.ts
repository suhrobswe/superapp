import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SigninAdminDto {
  @ApiProperty({
    type: String,
    description: 'Phone number of admin',
    example: '+998901234567',
  })
  @IsNotEmpty()
  @IsString()
  phone_number: string;

  @ApiProperty({
    type: String,
    description: 'Password of admin',
    example: 'Admin123!',
  })
  @IsNotEmpty()
  @IsString()
  password: string;
}
