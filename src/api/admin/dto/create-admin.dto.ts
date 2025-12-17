import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
} from 'class-validator';
import { IsPhoneNumber } from 'src/common/decorator/is-phone-number';

export class CreateAdminDto {
  @ApiProperty({
    type: String,
    description: 'Full name of admin',
    example: 'Doston Odilov',
  })
  @IsNotEmpty()
  @IsString()
  full_name: string;

  @ApiProperty({
    type: String,
    description: 'Phone number of admin',
    example: '+998901234567',
  })
  @IsNotEmpty()
  @IsPhoneNumber()
  phone_number: string;

  @ApiProperty({
    type: String,
    description: 'Login of admin',
    example: 'Doston01',
  })
  @IsNotEmpty()
  @IsString()
  login: string;

  @ApiProperty({
    type: String,
    description: 'Password of admin',
    example: 'Admin123!',
  })
  @IsNotEmpty()
  @IsStrongPassword()
  password: string;

  @ApiPropertyOptional({
    type: Boolean,
    description: 'Status of admin',
    example: false,
  })
  @IsOptional()
  is_active: boolean;

  @IsOptional()
  photo?: string;
}
