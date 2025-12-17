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
import { MeasureService } from './measure.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateMeasureDto } from './dto/create-measure.dto';
import { UpdateMeasureDto } from './dto/update-measure.dto';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { RolesGuard } from 'src/common/guard/roles.guard';

@ApiTags('Measures API')
@Controller('measure')
export class MeasureController {
  constructor(private readonly measureService: MeasureService) {}

  @ApiOperation({
    summary: 'Create measure',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Measure added success',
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
    description: 'Failed add measure',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on creating measure',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Post()
  @ApiBearerAuth()
  async createMeasure(@Body() createMeasureDto: CreateMeasureDto) {
    return this.measureService.create(createMeasureDto);
  }

  @ApiOperation({
    summary: 'Get all measures',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All measures fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            name: 'Kg',
            is_active: true,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched all measures',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all measures',
      },
    },
  })
  @Get()
  async getAllMeasures() {
    try {
      return this.measureService.findAll({
        order: { created_at: 'DESC' },
      });
    } catch (error) {
      throw new BadRequestException(`Error on fetching measures: ${error}`);
    }
  }

  @ApiOperation({
    summary: 'Get measure by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the payment  type',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Measure by ID fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          status_code: 200,
          message: 'success',
          data: {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            name: 'Kg',
            is_active: true,
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched measure by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch measure by ID',
      },
    },
  })
  @Get(':id')
  async getMeasureById(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.measureService.findOneById(id);
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching measure by ID: ${error}`,
      );
    }
  }

  @ApiOperation({
    summary: 'Update measure by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the measure',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'measure updated success',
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
    description: 'Failed update measure',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on updating measure',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Patch(':id')
  @ApiBearerAuth()
  async updateMeasure(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMeasureDto: UpdateMeasureDto,
  ) {
    return this.measureService.update(id, updateMeasureDto);
  }

  @ApiOperation({
    summary: 'Delete measure by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the measure',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Measure by ID deleted successfully',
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
    description: 'Failed delete measure by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on deleting measure by ID',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Delete(':id')
  @ApiBearerAuth()
  async deleteMeasure(@Param('id', ParseUUIDPipe) id: string) {
    return this.measureService.delete(id);
  }
}
