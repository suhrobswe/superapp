import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseUUIDPipe,
  Query,
  BadRequestException,
  Res,
} from '@nestjs/common';
import { PartnerService } from './partner.service';
import { CreatePartnerDto } from './dto/create-partner.dto';
import { UpdatePartnerDto } from './dto/update-partner.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { StatusPartner } from 'src/common/enum';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImageValidationPipe } from 'src/infrastructure/lib/pipe/image.validation.pipe';
import { FilterStatusDto } from './dto/status.dto';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { SigninPartnerDto } from './dto/signin-partner.dto';
import { ConfirmOTPDto } from '../user/dto/confirm-otp.dto';
import { Response } from 'express';
import { CookieGetter } from 'src/common/decorator/cookie-getter.decorator';
import { SigninDto } from '../user/dto/signin.dto';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';

@ApiTags('Partner API')
@Controller('partner')
@UseInterceptors(CacheInterceptor)
export class PartnerController {
  constructor(private readonly partnerService: PartnerService) {}

  @ApiOperation({
    summary: 'Create partner',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        logo: {
          type: 'string',
          format: 'binary',
        },
        phone_number: {
          type: 'string',
          format: 'string',
          example: '+998901234567',
        },
        password: {
          type: 'string',
          format: 'string',
          example: 'Strong123!',
        },
        email: {
          type: 'string',
          format: 'string',
          example: 'dole@example.com',
        },
        company_name: {
          type: 'string',
          format: 'string',
          example: 'MCHJ Dole',
        },
        status: {
          type: 'array',
          items: {
            enum: [
              StatusPartner.ACTIVE,
              StatusPartner.INACTIVE,
              StatusPartner.ARCHIVE,
            ],
            example: [
              StatusPartner.ACTIVE,
              StatusPartner.INACTIVE,
              StatusPartner.ARCHIVE,
            ],
          },
        },
        address: {
          type: 'string',
          format: 'string',
          example: 'Tashkent, Chilanzar District',
        },
        inn: {
          type: 'string',
          format: 'string',
          example: '8995400934',
        },
        mfo: {
          type: 'string',
          format: 'string',
          example: '00043',
        },
        company_card: {
          type: 'string',
          format: 'string',
          example: '8600 0540 3490 2384',
        },
        settlement_account: {
          type: 'string',
          format: 'string',
          example: '2021 8000 7057 4026 7001',
        },
        ceo_info: {
          type: 'string',
          format: 'string',
          example: 'John Doe',
        },
        instagram: {
          type: 'string',
          format: 'string',
          example: 'dole01',
        },
        telegram: {
          type: 'string',
          format: 'string',
          example: 'dole01',
        },
        facebook: {
          type: 'string',
          format: 'string',
          example: 'dole01',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Partner created success',
    schema: {
      example: {
        status_code: 201,
        message: 'success',
        data: {},
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed add partner',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on creating partner',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Post()
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('logo'))
  async createPlatform(
    @Body() createPartnerDto: CreatePartnerDto,
    @UploadedFile(new ImageValidationPipe())
    logo?: Express.Multer.File | undefined | any,
  ) {
    return this.partnerService.createPartner(createPartnerDto, logo);
  }

  @ApiOperation({
    summary: 'Signin partner',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Partner signed in successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: '+998901234567',
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed signing partner',
    schema: {
      example: {
        status_code: 400,
        message: 'Invalid username or password',
      },
    },
  })
  @Post('signin')
  async signin(@Body() signinDto: SigninPartnerDto) {
    return this.partnerService.signin(signinDto);
  }

  @ApiOperation({
    summary: 'Confirm OTP on login',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Confirm OTP successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          partner: {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            role: 'partner',
            phone_number: '+998901234567',
            password: 'hal23$#jknafladfjiwbui1324bjfa',
            email: 'dole@exapmle.com',
            company_name: 'MCHJ Dole',
            company_card: '8600 0540 3490 2384',
            settlement_account: '2021 8000 7057 4026 7001',
            status: 'active',
            address: 'Tashken, Chilanzar district',
            inn: '899500934',
            mfo: '00043',
            logo: 'logo.jpg',
            instagram: 'dole01',
            telegram: 'dole01',
            facebook: 'dole01',
          },
          access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9eyJpZCI6IjRkMGJ',
          access_token_expire: '24h',
          refresh_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9eyJpZCI6IjRkMGJ',
          refresh_token_expire: '15d',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed verifying OTP on login',
    schema: {
      example: {
        status_code: 400,
        message: 'OTP expired or invalid phone number',
      },
    },
  })
  @Post('signin-confirm')
  async confirmOTPSignin(
    @Body() confirmOTPDto: ConfirmOTPDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.partnerService.confirmOTPSignin(confirmOTPDto, res);
  }

  @ApiOperation({ summary: 'New access token for partner' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Get new access token success',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9eyJpZCI6IjRkMGJ',
          expire: '24h',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Fail new access token',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on refresh token',
      },
    },
  })
  @Post('refresh-token')
  refreshToken(@CookieGetter('refresh_token_partner') refresh_token: string) {
    return this.partnerService.refreshToken(refresh_token);
  }

  @ApiOperation({ summary: 'Logout partner' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Partner logged out success',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {},
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Fail on logging out partner',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on logout',
      },
    },
  })
  @UseGuards(JwtGuard)
  @Post('logout')
  @ApiBearerAuth()
  logout(
    @CookieGetter('refresh_token_partner') refresh_token: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.partnerService.logout(refresh_token, res);
  }

  @ApiOperation({
    summary: 'Send OTP for forgot password',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'OTP sent to phone number',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {},
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed to send OTP to phone number',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on generate OTP',
      },
    },
  })
  @Post('forgot-password')
  async forgotPassword(@Body() signinDto: SigninDto) {
    return this.partnerService.forgotPassword(signinDto);
  }

  @ApiOperation({
    summary: 'Confirm OTP and set a new password on partner',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Confirm OTP successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 'b2d4aa27-0768-4456-947f-f8930c294394',
          role: 'partner',
          phone_number: '+998901234567',
          password: 'hal23$#jknafladfjiwbui1324bjfa',
          email: 'dole@exapmle.com',
          company_name: 'MCHJ Dole',
          company_card: '8600 0540 3490 2384',
          settlement_account: '2021 8000 7057 4026 7001',
          status: 'active',
          address: 'Tashken, Chilanzar district',
          inn: '899500934',
          mfo: '00043',
          logo: 'logo.jpg',
          instagram: 'dole01',
          telegram: 'dole01',
          facebook: 'dole01',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed verifying OTP on login',
    schema: {
      example: {
        status_code: 400,
        message: 'OTP expired or invalid phone number',
      },
    },
  })
  @Post('forgot-password-confirm')
  async confirmForgotPassword(@Body() confirmOTPDto: ConfirmOTPDto) {
    return this.partnerService.confirmNewPassword(confirmOTPDto);
  }

  @ApiOperation({
    summary: 'Get all partners',
  })
  @ApiQuery({
    name: 'search',
    type: String,
    required: false,
    example: '+998901234567',
  })
  @ApiQuery({
    name: 'status',
    enum: StatusPartner,
    required: false,
    type: String,
    example: 'ACTIVE',
  })
  @ApiQuery({
    name: 'page',
    type: Number,
    required: false,
    example: 1,
  })
  @ApiQuery({
    name: 'page_size',
    type: Number,
    required: false,
    example: 10,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All partners fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            role: 'partner',
            phone_number: '+998901234567',
            password: 'hal23$#jknafladfjiwbui1324bjfa',
            email: 'dole@exapmle.com',
            company_name: 'MCHJ Dole',
            company_card: '8600 0540 3490 2384',
            settlement_account: '2021 8000 7057 4026 7001',
            status: 'active',
            address: 'Tashken, Chilanzar district',
            inn: '899500934',
            mfo: '00043',
            logo: 'logo.jpg',
            instagram: 'dole01',
            telegram: 'dole01',
            facebook: 'dole01',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched all partners',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all partners',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Get()
  @ApiBearerAuth()
  async getAllPartners(@Query() filterDto: FilterStatusDto) {
    return this.partnerService.getAllPartners(filterDto);
  }

  @ApiOperation({
    summary: 'Get all partners without pagination',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All partners fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            role: 'partner',
            phone_number: '+998901234567',
            password: 'hal23$#jknafladfjiwbui1324bjfa',
            email: 'dole@exapmle.com',
            company_name: 'MCHJ Dole',
            company_card: '8600 0540 3490 2384',
            settlement_account: '2021 8000 7057 4026 7001',
            status: 'active',
            address: 'Tashken, Chilanzar district',
            inn: '899500934',
            mfo: '00043',
            logo: 'logo.jpg',
            instagram: 'dole01',
            telegram: 'dole01',
            facebook: 'dole01',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched all partners',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all partners',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Get('all')
  @ApiBearerAuth()
  async getAllPartnersForSelect() {
    return this.partnerService.findAll();
  }

  @ApiOperation({
    summary: 'Get partner by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the partner',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Partner by ID fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 'b2d4aa27-0768-4456-947f-f8930c294394',
          role: 'partner',
          phone_number: '+998901234567',
          password: 'hal23$#jknafladfjiwbui1324bjfa',
          email: 'dole@exapmle.com',
          company_name: 'MCHJ Dole',
          company_card: '8600 0540 3490 2384',
          settlement_account: '2021 8000 7057 4026 7001',
          status: 'active',
          address: 'Tashken, Chilanzar district',
          inn: '899500934',
          mfo: '00043',
          logo: 'logo.jpg',
          instagram: 'dole01',
          telegram: 'dole01',
          facebook: 'dole01',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched partner by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch partner by ID',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Get(':id')
  @ApiBearerAuth()
  async getPartnerById(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.partnerService.findOneById(id);
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching partner by ID: ${error}`,
      );
    }
  }

  @ApiOperation({
    summary: 'Update partner by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the partner',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        logo: {
          type: 'string',
          format: 'binary',
        },
        phone_number: {
          type: 'string',
          format: 'string',
          example: '+998901234567',
        },
        password: {
          type: 'string',
          format: 'string',
          example: 'Strong123!',
        },
        email: {
          type: 'string',
          format: 'string',
          example: 'dole@example.com',
        },
        company_name: {
          type: 'string',
          format: 'string',
          example: 'MCHJ Dole',
        },
        status: {
          type: 'array',
          items: {
            enum: [
              StatusPartner.ACTIVE,
              StatusPartner.INACTIVE,
              StatusPartner.ARCHIVE,
            ],
            example: [
              StatusPartner.ACTIVE,
              StatusPartner.INACTIVE,
              StatusPartner.ARCHIVE,
            ],
          },
        },
        address: {
          type: 'string',
          format: 'string',
          example: 'Tashkent, Chilanzar District',
        },
        inn: {
          type: 'string',
          format: 'string',
          example: '8995400934',
        },
        mfo: {
          type: 'string',
          format: 'string',
          example: '00043',
        },
        company_card: {
          type: 'string',
          format: 'string',
          example: '8600 0540 3490 2384',
        },
        settlement_account: {
          type: 'string',
          format: 'string',
          example: '2021 8000 7057 4026 7001',
        },
        ceo_info: {
          type: 'string',
          format: 'string',
          example: 'John Doe',
        },
        instagram: {
          type: 'string',
          format: 'string',
          example: 'dole01',
        },
        telegram: {
          type: 'string',
          format: 'string',
          example: 'dole01',
        },
        facebook: {
          type: 'string',
          format: 'string',
          example: 'dole01',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Partner updated success',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 'b2d4aa27-0768-4456-947f-f8930c294394',
          phone_number: '+998901234567',
          password: 'hal23$#jknafladfjiwbui1324bjfa',
          email: 'dole@exapmle.com',
          company_name: 'MCHJ Dole',
          company_card: '8600 0540 3490 2384',
          settlement_account: '2021 8000 7057 4026 7001',
          status: 'active',
          address: 'Tashken, Chilanzar district',
          inn: '899500934',
          mfo: '00043',
          logo: 'logo.jpg',
          instagram: 'dole01',
          telegram: 'dole01',
          facebook: 'dole01',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed update partner',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on updating partner',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Patch(':id')
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('logo'))
  async updatePlatform(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePartnerDto: UpdatePartnerDto,
    @UploadedFile(new ImageValidationPipe()) logo?: Express.Multer.File | any,
  ) {
    return this.partnerService.updatePartner(id, updatePartnerDto, logo);
  }

  @ApiOperation({
    summary: 'Delete partner by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the partner',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Partner by ID deleted successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {},
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed delete partner by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on deleting partner by ID',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Delete(':id')
  @ApiBearerAuth()
  async deletePartner(@Param('id', ParseUUIDPipe) id: string) {
    return this.partnerService.deletePartner(id);
  }
}
