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
  BadRequestException,
  ParseUUIDPipe,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';

@ApiTags('Orders API')
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @ApiOperation({
    summary: 'Create order',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Order added success',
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
    description: 'Failed add order',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on creating order',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Post()
  @ApiBearerAuth()
  async createOrder(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto);
  }

  @ApiOperation({
    summary: 'Get all orders',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All orders fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            is_active: true,
            order_id: 123,
            customer: 'Nurgaliev Islam Maratovich\n +998 90 000 00 01',
            status: 'ACTIVE',
            product: 'Tovuq',
            count: '1200 pcs',
            price: 1200000,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched all orders',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all orders',
      },
    },
  })
  @Get()
  async getAllOrders() {
    try {
      return this.orderService.findAll({
        order: { created_at: 'DESC' },
      });
    } catch (error) {
      throw new BadRequestException(`Error on fetching orders: ${error}`);
    }
  }

  @ApiOperation({
    summary: 'Get order by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the order',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Order by ID fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          status_code: 200,
          message: 'success',
          data: {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            is_active: true,
            order_id: 123,
            customer: 'Nurgaliev Islam Maratovich\n +998 90 000 00 01',
            status: 'ACTIVE',
            product: 'Tovuq',
            count: '1200 pcs',
            price: 1200000,
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched order by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch order by ID',
      },
    },
  })
  @Get(':id')
  async getOrderById(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.orderService.findOneById(id);
    } catch (error) {
      throw new BadRequestException(`Error on fetching order by ID: ${error}`);
    }
  }

  @ApiOperation({
    summary: 'Update order by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the order',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Order updated success',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 'b2d4aa27-0768-4456-947f-f8930c294394',
          is_active: true,
          order_id: 123,
          customer: 'Nurgaliev Islam Maratovich\n +998 90 000 00 01',
          status: 'ACTIVE',
          product: 'Tovuq',
          count: '1200 pcs',
          price: 1200000,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed update order',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on updating order',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Patch(':id')
  @ApiBearerAuth()
  async updateOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.orderService.update(id, updateOrderDto);
  }

  @ApiOperation({
    summary: 'Delete order by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the order',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Order by ID deleted successfully',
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
    description: 'Failed delete order by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on deleting order by ID',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Delete(':id')
  @ApiBearerAuth()
  async deleteOrder(@Param('id', ParseUUIDPipe) id: string) {
    return this.orderService.delete(id);
  }
}
