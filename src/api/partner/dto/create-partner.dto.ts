import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
} from 'class-validator';
import { IsPhoneNumber } from 'src/common/decorator/is-phone-number';
import { StatusPartner } from 'src/common/enum';

export class CreatePartnerDto {
  @IsOptional()
  logo?: any;

  @ApiProperty({
    type: String,
    description: 'Phone number of partner',
    example: '+998901234567',
  })
  @IsPhoneNumber()
  phone_number: string;

  @ApiProperty({
    type: String,
    description: 'Password of partner',
    example: 'Strong123!',
  })
  @IsNotEmpty()
  @IsStrongPassword()
  password: string;

  @ApiProperty({
    type: String,
    description: 'Email address of partner',
    example: 'company@example.com',
  })
  @IsOptional()
  email: string;

  @ApiProperty({
    type: String,
    description: 'Company name of partner',
    example: 'MCHJ Dole',
  })
  @IsNotEmpty()
  @IsString()
  company_name: string;

  @ApiProperty({
    type: String,
    description: 'Card of company',
    example: '8600 0540 3490 2384',
  })
  @IsNotEmpty()
  @IsString()
  company_card: string;

  @ApiProperty({
    type: String,
    description: 'Settelement of company',
    example: '2021 8000 7057 4026 7001',
  })
  @IsNotEmpty()
  @IsString()
  settlement_account: string;

  @ApiProperty({
    type: String,
    description: 'Status of partner',
    enum: StatusPartner,
    isArray: true,
    example: [
      StatusPartner.ACTIVE,
      StatusPartner.INACTIVE,
      StatusPartner.ARCHIVE,
    ],
  })
  @IsNotEmpty()
  @IsEnum(StatusPartner)
  status: StatusPartner;

  @ApiProperty({
    type: String,
    description: 'Address of partner',
    example: 'Tashkent, Chilanzar district',
  })
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiProperty({
    type: String,
    description: 'INN of partner',
    example: '8895400934',
  })
  @IsNotEmpty()
  @IsString()
  inn: string;

  @ApiProperty({
    type: String,
    description: 'MFO of partner',
    example: '00043',
  })
  @IsNotEmpty()
  @IsString()
  mfo: string;

  @ApiProperty({
    type: String,
    description: 'Info of partner',
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  ceo_info: string;

  @ApiProperty({
    type: String,
    description: 'Instagram of partner',
    example: 'dole01',
  })
  @IsOptional()
  instagram: string;

  @ApiProperty({
    type: String,
    description: 'Telegram of partner',
    example: 'dole01',
  })
  @IsOptional()
  telegram: string;

  @ApiProperty({
    type: String,
    description: 'Facebook of partner',
    example: 'dole01',
  })
  @IsOptional()
  facebook: string;
}
