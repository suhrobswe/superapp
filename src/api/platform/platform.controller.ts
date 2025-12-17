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
  UploadedFile,
  UseInterceptors,
  ParseUUIDPipe,
  UseGuards,
  Query,
} from '@nestjs/common';
import { PlatformService } from './platform.service';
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
import { CreatePlatformDto } from './dto/create-platform.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImageValidationPipe } from 'src/infrastructure/lib/pipe/image.validation.pipe';
import { UpdatePlatformDto } from './dto/update-platform.dto';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { UpdateCatalogueDto } from './dto/status.dto';
import { FilterProductDto } from './dto/filter-product.dto copy';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';

@ApiTags('Platform products API')
@Controller('platform')
export class PlatformController {
  constructor(private readonly platformService: PlatformService) {}

  @ApiOperation({
    summary: 'Create platform product',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        icon: {
          type: 'string',
          format: 'binary',
        },
        name: {
          type: 'string',
          format: 'string',
          example: 'Parrandachilik',
        },
        route: {
          type: 'string',
          format: 'string',
          example: 'https://parrandachilik.uz',
        },
        is_active: {
          type: 'boolean',
          example: true,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Platform product added success',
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
    description: 'Failed add platform product',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on creating platform',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Post()
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('icon'))
  async createPlatform(
    @Body() createPlatformDto: CreatePlatformDto,
    @UploadedFile(new ImageValidationPipe()) icon: Express.Multer.File | any,
  ) {
    if (!icon) {
      throw new BadRequestException('Icon must be included');
    }
    return this.platformService.createPlatform(createPlatformDto, icon);
  }

  @ApiOperation({
    summary: 'Get all platfrom products',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All platform products fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            name: 'Parrandachilik',
            is_active: true,
            icon: 'parrandachilik.svg',
            route: 'https://parrandachilik.uz',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched all platform products',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all platform products',
      },
    },
  })
  @Get()
  async getAllPlatformProducts() {
    try {
      return this.platformService.findAll({
        order: { created_at: 'DESC' },
      });
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching platform products: ${error}`,
      );
    }
  }

  @ApiOperation({
    summary: 'Get categories by product name',
  })
  @ApiParam({
    name: 'productName',
    description: 'Name of the product',
    type: String,
    example: 'Parrandachilik',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Categories of products fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 'b2d4aa27-0768-4456-947f-f8930c294394',
            photo: 'photo.jpg',
            title: 'Category of Tovuqlar',
            is_active: true,
            created_at: '1730288822952',
            updated_at: '1730288797974',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched categories of product',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch categories of product',
      },
    },
  })
  @Get('categories/:productName')
  async getCategoriesByProductName(@Param('productName') productName: string) {
    try {
      return this.platformService.getCategoriesByProduct(productName);
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching platform products: ${error}`,
      );
    }
  }

  @ApiOperation({
    summary: 'Get platfrom product by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the platform',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Platform product by ID fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          status_code: 200,
          message: 'success',
          data: [
            {
              id: 1,
              name: 'Banners',
              route: 'http://localhost:3002/api/v1/banners',
              items: [
                {
                  id: 'dd08fdd2-dab2-4008-96ac-4aea92585069',
                  is_active: true,
                  created_at: '1743537667709',
                  updated_at: '1743537681883',
                  media: 'photo.jpg',
                  title: 'Banner',
                  end_time: '2025-03-31T09:30:00.000Z',
                },
                {
                  id: '4bb30100-bc5f-47c1-b322-ee34359c4530',
                  is_active: true,
                  created_at: '1743537490361',
                  updated_at: '1743537518458',
                  media: 'photo.jpg',
                  title: 'Banner',
                  end_time: '2025-03-31T09:30:00.000Z',
                },
                {
                  id: 'd0b60425-0353-4515-a087-afa5482dbe56',
                  is_active: true,
                  created_at: '1743533434191',
                  updated_at: '1743537424960',
                  media: 'photo.jpg',
                  title: 'Banner',
                  end_time: '2025-03-31T09:30:00.000Z',
                },
              ],
              number: 3,
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched platform product by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch platform product by ID',
      },
    },
  })
  @Get('id/:id')
  async getPlatformById(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.platformService.findOneById(id);
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching platform by ID: ${error}`,
      );
    }
  }

  @ApiOperation({
    summary: 'Update platform product by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the platform',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        icon: {
          type: 'string',
          format: 'binary',
        },
        name: {
          type: 'string',
          format: 'string',
          example: 'Parrandachilik',
        },
        route: {
          type: 'string',
          format: 'string',
          example: 'https://parrandachilik.uz',
        },
        is_active: {
          type: 'boolean',
          example: false,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Platform product updated success',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 'b2d4aa27-0768-4456-947f-f8930c294394',
          name: 'Parrandachilik',
          is_active: true,
          icon: 'parrandachilik.svg',
          route: 'https://parrandachilik.uz',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed update platform product',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on updating platform',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Patch(':id')
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('icon'))
  async updatePlatform(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePlatformDto: UpdatePlatformDto,
    @UploadedFile(new ImageValidationPipe()) icon?: Express.Multer.File | any,
  ) {
    return this.platformService.updatePlatform(id, updatePlatformDto, icon);
  }

  @ApiOperation({
    summary: 'Delete platfrom product by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the platform',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Platform product by ID deleted successfully',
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
    description: 'Failed delete platform product by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on deleting platform product by ID',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Delete(':id')
  @ApiBearerAuth()
  async deletePlatform(@Param('id', ParseUUIDPipe) id: string) {
    return this.platformService.deletePlatform(id);
  }

  @ApiOperation({
    summary: 'Get products',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the platform',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Products fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 'parrandachilik.uz',
          name: 'Parrandachilik',
          is_active: true,
          icon: 'parrandachilik.svg',
          route: 'https://parrandachilik.uz',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched products',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch products',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Get('products/:id')
  @ApiBearerAuth()
  async getProducts(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.platformService.getProducts(id);
    } catch (error) {
      throw new BadRequestException(`Error on fetching products: ${error}`);
    }
  }

  @ApiOperation({ summary: 'Update status of catalogue' })
  @ApiParam({
    name: 'name',
    type: String,
    description: 'name of the catalogue',
    example: 'banners',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Status updated successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'Status updated',
        data: {
          id: 1,
          name: 'Banners',
          is_active: true,
          route: `https://parradachilik.uz/banners`,
          items: ['photo1.jpg', 'photo2.jpg', 'photo3.jpg'],
          number: 14,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed to update status',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on update status catalogue',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @Patch('products/:name')
  @ApiBearerAuth()
  async updateStatusProduct(
    @Param('name') name: string,
    @Body() dto: UpdateCatalogueDto,
  ) {
    return this.platformService.updateStatusProduct(name, dto);
  }

  @ApiOperation({
    summary: 'Get all goods',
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
  @ApiQuery({
    name: 'partner_id',
    type: String,
    required: false,
    example: '83bded4d-d47f-4177-810f-6935471aa362',
  })
  @ApiQuery({
    name: 'product',
    type: String,
    required: false,
    example: 'Parrandachilik',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Goods fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: '83bded4d-d47f-4177-810f-6935471aa362',
            is_active: true,
            created_at: '1744344334659',
            updated_at: '1744344334659',
            name: 'Bedana',
            description: 'Kichik bedana',
            deactivate_url:
              'http://localhost:3002/api/v1/goods/deactivate/fe2475e6-ab5e-4d4a-bc74-05eb01856628',
            features: '{"title":"hello","description":"world"}',
            product: 'Parrandachilik',
            partner_id: '0fad9668-c606-4f67-9436-38a3fe9bd655',
            images: [
              {
                id: 8,
                image:
                  'pexels-luoqing-29747730__a3a9532a-34ff-4bbc-9bf2-79be49b77017.jpg',
              },
            ],
            category: {
              id: 'c849b18b-1676-4d12-8ec1-576de28c9626',
              is_active: true,
              created_at: '1744344138779',
              updated_at: '1744344138779',
              photo:
                'pexels-larissa-barbosa-945746-1870376__9343ca7a-ec94-49d3-9310-e1532b18feff.jpg',
              title: 'Oq bedana',
            },
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched goods',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch goods',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Get('goods')
  @ApiBearerAuth()
  async getGoods(@Query() filterDto: FilterProductDto) {
    try {
      return this.platformService.getGoods(filterDto);
    } catch (error) {
      throw new BadRequestException(`Error on fetching goods: ${error}`);
    }
  }

  @ApiOperation({ summary: 'Get a good by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    example: '83bded4d-d47f-4177-810f-6935471aa362',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Goods by id fetched successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: '83bded4d-d47f-4177-810f-6935471aa362',
          is_active: true,
          created_at: '1744344334659',
          updated_at: '1744344334659',
          name: 'Bedana',
          description: 'Kichik bedana',
          deactivate_url:
            'http://localhost:3002/api/v1/goods/deactivate/fe2475e6-ab5e-4d4a-bc74-05eb01856628',
          features: '{"title":"hello","description":"world"}',
          product: 'Parrandachilik',
          partner_id: '0fad9668-c606-4f67-9436-38a3fe9bd655',
          images: [
            {
              id: 8,
              image:
                'pexels-luoqing-29747730__a3a9532a-34ff-4bbc-9bf2-79be49b77017.jpg',
            },
          ],
          category: {
            id: 'c849b18b-1676-4d12-8ec1-576de28c9626',
            is_active: true,
            created_at: '1744344138779',
            updated_at: '1744344138779',
            photo:
              'pexels-larissa-barbosa-945746-1870376__9343ca7a-ec94-49d3-9310-e1532b18feff.jpg',
            title: 'Oq bedana',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed fetched goods by id',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch goods by id',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Get('goods/:id')
  @ApiBearerAuth()
  async getGoodById(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.platformService.getGoodsById(id);
    } catch (error) {
      throw new BadRequestException(`Error on fetching good by id: ${error}`);
    }
  }
}
