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
  Query,
} from '@nestjs/common';
import { IncomeService } from './income.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateIncomeDto } from './dto/create-income.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { FilterDto } from 'src/common/dto/filter.dto';
import { UserID } from 'src/common/decorator/user-id.decorator';

@ApiTags('Incomes API')
@Controller('income')
export class IncomeController {
  constructor(private readonly incomeService: IncomeService) {}

  @ApiOperation({
    summary: 'Create income',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Income added success',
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
    description: 'Failed add income',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on creating income',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Post()
  @ApiBearerAuth()
  async createIncome(@Body() createIncomeDto: CreateIncomeDto) {
    return this.incomeService.create(createIncomeDto);
  }

  @ApiOperation({
    summary: 'Get all incomes',
  })
  @ApiQuery({
    name: 'search',
    type: String,
    required: false,
    example: 'Tovuq',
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
    description: 'All incomes fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            goods_image: 'image.jpg',
            goods_name: 'Tovuq',
            quantity: 1200,
            measure: 'Kg',
            price: 50000,
            payment_types: ['Cash', 'Card'],
            is_active: true,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched all incomes',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all incomes',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Get()
  @ApiBearerAuth()
  async getAllIncomes(@UserID() id: string, @Query() filterDto: FilterDto) {
    try {
      return this.incomeService.getAllIncomes(id, filterDto);
    } catch (error) {
      throw new BadRequestException(`Error on fetching incomes: ${error}`);
    }
  }

  @ApiOperation({
    summary: 'Get incom by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the income',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Income by ID fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          status_code: 200,
          message: 'success',
          data: {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            goods_image: 'image.jpg',
            goods_name: 'Tovuq',
            quantity: 1200,
            measure: 'Kg',
            price: 50000,
            payment_types: ['Cash', 'Card'],
            is_active: true,
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched income by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch income by ID',
      },
    },
  })
  @Get(':id')
  async getIncomeById(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.incomeService.getIncomeById(id);
    } catch (error) {
      throw new BadRequestException(`Error on fetching income by ID: ${error}`);
    }
  }

  @ApiOperation({
    summary: 'Update income by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the platform',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Income updated success',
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
    description: 'Failed update income',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on updating income',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Patch(':id')
  @ApiBearerAuth()
  async updateIncome(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateIncomeDto: UpdateIncomeDto,
  ) {
    return this.incomeService.update(id, updateIncomeDto);
  }

  @ApiOperation({
    summary: 'Delete income by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the income',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Income by ID deleted successfully',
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
    description: 'Failed delete income by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on deleting income by ID',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Delete(':id')
  @ApiBearerAuth()
  async deleteIncome(@Param('id', ParseUUIDPipe) id: string) {
    return this.incomeService.delete(id);
  }
}
