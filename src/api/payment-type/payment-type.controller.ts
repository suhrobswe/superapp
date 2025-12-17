import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  BadRequestException,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { PaymentTypeService } from './payment-type.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreatePaymentTypeDto } from './dto/create-payment-type.dto';
import { UpdatePaymentTypeDto } from './dto/update-payment-type.dto';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';

@ApiTags('Payment types API')
@Controller('payment-type')
export class PaymentTypeController {
  constructor(private readonly paymentTypeService: PaymentTypeService) {}

  @ApiOperation({
    summary: 'Create payment type',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Payment type added success',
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
    description: 'Failed add payment type',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on creating payment type',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Post()
  @ApiBearerAuth()
  async createPaymentType(@Body() createPaymentTypeDto: CreatePaymentTypeDto) {
    return this.paymentTypeService.create(createPaymentTypeDto);
  }

  @ApiOperation({
    summary: 'Get all payment types',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All payment types fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            name: 'Cash',
            is_active: true,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched all payment types',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all payment types',
      },
    },
  })
  @Get()
  async getAllPaymentTypes() {
    try {
      return this.paymentTypeService.findAll({
        order: { created_at: 'DESC' },
      });
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching payment types: ${error}`,
      );
    }
  }

  @ApiOperation({
    summary: 'Get payment type by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the payment  type',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment type by ID fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          status_code: 200,
          message: 'success',
          data: {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            name: 'Cash',
            is_active: true,
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched payment type by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch payment type by ID',
      },
    },
  })
  @Get(':id')
  async getPaymentTypById(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.paymentTypeService.findOneById(id);
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching payment type by ID: ${error}`,
      );
    }
  }

  @ApiOperation({
    summary: 'Update payment type by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the payment type',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment type updated success',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 'b2d4aa27-0768-4456-947f-f8930c294394',
          name: 'Cash',
          is_active: true,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed update payment type',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on updating payment type',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Patch(':id')
  @ApiBearerAuth()
  async updatePaymentType(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePaymentTypeDto: UpdatePaymentTypeDto,
  ) {
    return this.paymentTypeService.update(id, updatePaymentTypeDto);
  }

  @ApiOperation({
    summary: 'Delete payment type by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the payment type',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment type by ID deleted successfully',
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
    description: 'Failed delete payment type by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on deleting payment type by ID',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Delete(':id')
  @ApiBearerAuth()
  async deletePaymentType(@Param('id', ParseUUIDPipe) id: string) {
    return this.paymentTypeService.delete(id);
  }
}
