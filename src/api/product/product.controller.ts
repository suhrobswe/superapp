import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFiles,
  HttpStatus,
  BadRequestException,
  ParseUUIDPipe,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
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
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { UserID } from 'src/common/decorator/user-id.decorator';
import { DeactivateGoodsDto } from './dto/deactive-goods.dto';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { GoodsFilterDto } from './dto/goods-filter.dto';

@ApiTags('Goods API')
@Controller('goods')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @ApiOperation({
    summary: 'Create goods',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        images: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
        name: {
          type: 'string',
          example: 'Tovuq',
        },
        description: {
          type: 'string',
          example: 'Qora tovuq, 1 kg, tozalangan',
        },
        product: {
          type: 'string',
          example: 'Parrandachilik',
        },
        category_id: {
          type: 'string',
          format: 'uuid',
          example: 'a79f9f6a-dc32-4fcb-a3c1-8dabc1c51e9b',
          description: 'Kategoriya ID (optional)',
        },
        features: {
          type: 'array',
          description: 'Mahsulotning qoshimcha xususiyatlari',
          items: {
            type: 'object',
            properties: {
              title: {
                type: 'string',
                example: 'Tovuq',
                description: 'Xususiyat nomi',
              },
              description: {
                type: 'string',
                example: 'Mahsulot tavsifi',
                description: 'Xususiyat tavsifi',
              },
            },
          },
          example: [
            {
              title: 'Tovuq',
              description: 'Mahsulot tavsifi',
            },
            {
              title: 'Yengil',
              description: 'Faqat 1.2 kg ogirlikda',
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed add a new goods',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on creating goods',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Post()
  @ApiBearerAuth()
  @UseInterceptors(FilesInterceptor('images'))
  async createProduct(
    @UserID() id: string,
    @Body() createProductDto: CreateProductDto,
    @UploadedFiles()
    images: Express.Multer.File[] | any,
  ) {
    if (createProductDto.product.toLowerCase() === 'parrandachilik') {
      return this.productService.createParranda(id, createProductDto, images);
    } else {
      throw new BadRequestException('Invalid name of the product');
    }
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
    name: 'product',
    type: String,
    required: false,
    example: 'Parrandachilik',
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
    description: 'All goods fetched successfully',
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
    description: 'Failed fetched all goods',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all goods',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Get()
  @ApiBearerAuth()
  async getAllProducts(
    @UserID() id: string,
    @Query() filterDto: GoodsFilterDto,
  ) {
    try {
      return this.productService.getAllProducts(id, filterDto);
    } catch (error) {
      throw new BadRequestException(`Error on fetching goods: ${error}`);
    }
  }

  @ApiOperation({
    summary: 'Get all goods by product name',
  })
  @ApiParam({
    name: 'name',
    description: 'Name of the product',
    type: String,
    example: 'Parrandachilik',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'All goods fetched successfully by product name',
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
    description: 'Failed fetched all goods by product name',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch all goods by product name',
      },
    },
  })
  @Get('/product/:name')
  async getAllProductsByPlatform(@Param('name') name: string) {
    try {
      return this.productService.getAllProductsByPlatform(name);
    } catch (error) {
      throw new BadRequestException(`Error on fetching goods: ${error}`);
    }
  }

  @ApiOperation({
    summary: 'Get goods by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the goods',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Goods by ID fetched successfully',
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
    description: 'Failed fetched goods by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on fetch goods by ID',
      },
    },
  })
  @Get(':id')
  async getProductById(@Param('id', ParseUUIDPipe) id: string) {
    try {
      return this.productService.getProductById(id);
    } catch (error) {
      throw new BadRequestException(`Error on fetching goods by ID: ${error}`);
    }
  }

  @ApiOperation({
    summary: 'Deactivate goods by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the goods',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        is_active: {
          type: 'boolean',
          format: 'boolean',
          example: false,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Goods update success',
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
    description: 'Failed deactivate goods',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on deactivating goods',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Patch('deactivate/:id')
  @ApiBearerAuth()
  async deactiveProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeactivateGoodsDto,
  ) {
    try {
      await this.productService.findOneById(id);
      await this.productService.getRepository.update(id, {
        ...dto,
        updated_at: Date.now(),
      });
      const product = await this.productService.findOneById(id, {
        relations: ['images', 'category'],
      });
      return product;
    } catch (error) {
      throw new BadRequestException(
        `Error on deactivate goods: ${error.message}`,
      );
    }
  }

  @ApiOperation({
    summary: 'Update goods by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the goods',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        is_active: {
          type: 'boolean',
          example: true,
        },
        images: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
        name: {
          type: 'string',
          example: 'Tovuq',
        },
        description: {
          type: 'string',
          example: 'Qora tovuq, 1 kg, tozalangan',
        },
        category_id: {
          type: 'string',
          format: 'uuid',
          example: 'a79f9f6a-dc32-4fcb-a3c1-8dabc1c51e9b',
          description: 'Kategoriya ID (optional)',
        },
        features: {
          type: 'array',
          description: 'Mahsulotning qoshimcha xususiyatlari',
          items: {
            type: 'object',
            properties: {
              title: {
                type: 'string',
                example: 'Tovuq',
                description: 'Xususiyat nomi',
              },
              description: {
                type: 'string',
                example: 'Faqat 1.2 kg ogirlikda',
                description: 'Xususiyat tavsifi',
              },
            },
          },
          example: [
            {
              title: 'Tovuq',
              description: 'Mahsulot tavsifi',
            },
            {
              title: 'Tovuq 2',
              description: 'Faqat 1.2 kg ogirlikda',
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Goods update success',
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
    description: 'Failed update goods',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on updating goods',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Patch(':id')
  @ApiBearerAuth()
  @UseInterceptors(FilesInterceptor('images'))
  async updateProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProductDto: UpdateProductDto,
    @UploadedFiles()
    images: Express.Multer.File[] | any,
  ) {
    return this.productService.updateProduct(id, updateProductDto, images);
  }

  @ApiOperation({
    summary: 'Delete goods by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the goods',
    type: String,
    example: 'b2d4aa27-0768-4456-947f-f8930c294394',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Goods by ID deleted successfully',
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
    description: 'Failed delete goods by ID',
    schema: {
      example: {
        status_code: 400,
        message: 'Error on deleting goods by ID',
      },
    },
  })
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('superadmin', 'admin', 'partner')
  @Delete(':id')
  @ApiBearerAuth()
  async deleteProduct(@Param('id', ParseUUIDPipe) id: string) {
    return this.productService.deleteProduct(id);
  }
}
