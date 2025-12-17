import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductEntity } from 'src/core/entity/product.entity';
import { ProductRepository } from 'src/core/repository/parranda-product.repository';
import { ProductImageEntity } from 'src/core/entity/product-image.entity';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { Brackets, DataSource, DeepPartial } from 'typeorm';
import { FileService } from '../file/file.service';
import { Pager } from 'src/infrastructure/lib/pagination';
import { CategoryEntity } from 'src/core/entity/category.entity';
import { config } from 'src/config';
import { GoodsFilterDto } from './dto/goods-filter.dto';

@Injectable()
export class ProductService extends BaseService<
  CreateProductDto,
  DeepPartial<ProductEntity>
> {
  constructor(
    @InjectRepository(ProductEntity) repository: ProductRepository,
    private readonly dataSource: DataSource,
    private readonly fileService: FileService,
  ) {
    super(repository);
  }

  async createParranda(
    id: string,
    createProductDto: CreateProductDto,
    files: Express.Multer.File[] | any,
  ) {
    delete createProductDto?.product;
    const query_runner = this.dataSource.createQueryRunner();
    await query_runner.connect();
    await query_runner.startTransaction();
    try {
      const category = createProductDto.category_id
        ? await query_runner.manager.findOneOrFail(CategoryEntity, {
            where: { id: createProductDto.category_id },
          })
        : null;
      if (!category) {
        throw new BadRequestException('Category not found');
      }
      let product = query_runner.manager.create(ProductEntity, {
        ...createProductDto,
        partner_id: id,
        category,
      });
      product = await query_runner.manager.save(product);
      const deactivate_url = `${config.PARRANDACHILIK_API}/goods/deactivate/${product.id}`;
      await query_runner.manager.update(ProductEntity, product.id, {
        deactivate_url,
        updated_at: Date.now(),
      });
      await Promise.all(
        files.map(async (file: any) => {
          const image = await this.fileService.createFile(file);
          const product_image = query_runner.manager.create(
            ProductImageEntity,
            {
              image,
              product,
            },
          );
          return query_runner.manager.save(product_image);
        }),
      );
      await query_runner.commitTransaction();
      return {
        status_code: 201,
        message: 'success',
        data: {},
      };
    } catch (error) {
      await query_runner.rollbackTransaction();
      throw new BadRequestException(`Error on creating product: ${error}`);
    } finally {
      await query_runner.release();
    }
  }

  async getAllProducts(id: string, filterDto: GoodsFilterDto) {
    try {
      const { search, product, page = 1, page_size = 10 } = filterDto;
      const queryBuilder = this.getRepository
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.images', 'images')
        .leftJoinAndSelect('product.category', 'category')
        .where('product.partner_id = :partner_id', { partner_id: id });
      if (search) {
        queryBuilder.andWhere(
          new Brackets((qb) => {
            qb.where('product.name ILIKE :search', { search: `%${search}%` })
              .orWhere('product.description ILIKE :search', {
                search: `%${search}%`,
              })
              .orWhere('category.title ILIKE :search', {
                search: `%${search}%`,
              })
              .orWhere(`product.features::text ILIKE :search`, {
                search: `%${search}%`,
              });
          }),
        );
      }
      if (product) {
        queryBuilder.andWhere('product.product ILIKE :product', {
          product: `%${product}%`,
        });
      }
      const take = +page_size;
      const skip = (Math.max(+page, 1) - 1) * take;
      const [data, count] = await queryBuilder
        .orderBy('product.created_at', 'DESC')
        .take(take)
        .skip(skip)
        .getManyAndCount();
      const imageExtensions = ['jpeg', 'jpg', 'png', 'svg', 'heic', 'webp'];
      const filteredData = data.map((product) => {
        const images = (product.images || [])
          .filter((img: any) => {
            const ext = img?.image.split('.').pop()?.toLowerCase();
            return imageExtensions.includes(ext);
          })
          .sort(
            (a: any, b: any) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime(),
          );
        return {
          ...product,
          images: images.length ? [images[0]] : [],
        };
      });
      return Pager.of(filteredData, count, take, +page, 200, 'success');
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching all goods: ${error.message}`,
      );
    }
  }

  async getProductById(id: string) {
    try {
      const product = await this.getRepository.findOne({
        where: { id },
        relations: ['images', 'category'],
      });
      if (!product) {
        throw new NotFoundException(`Product with id ${id} not found`);
      }
      if (product.images?.length) {
        const videoExtensions = [
          '.mp4',
          '.mov',
          '.avi',
          '.mkv',
          '.webm',
          '.mpeg',
          '.mpg',
          '.3gp',
          '.m4v',
        ];
        const isVideo = (file: any) => {
          const lowerUrl = file.image.toLowerCase();
          return videoExtensions.some((ext) => lowerUrl.endsWith(ext));
        };
        const videos = product.images.filter(isVideo);
        const others = product.images.filter((img: any) => !isVideo(img));
        product.images = [...videos, ...others];
      }
      return {
        statusCode: 200,
        message: 'success',
        data: product,
      };
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching product by id: ${error.message}`,
      );
    }
  }

  async getAllProductsByPlatform(name: string) {
    try {
      const products = await this.getRepository
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.images', 'images')
        .leftJoinAndSelect('product.category', 'category')
        .where('product.product = :product', { product: name })
        .orderBy('product.created_at', 'DESC')
        .getMany();
      if (!products.length) {
        throw new NotFoundException('Product not found');
      }
      return {
        status_code: 200,
        message: 'success',
        data: products,
      };
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching goods by product: ${error.message}`,
      );
    }
  }

  async updateProduct(
    id: string,
    updateProductDto: UpdateProductDto,
    files?: Express.Multer.File[] | any,
  ) {
    delete updateProductDto?.product;
    const query_runner = this.dataSource.createQueryRunner();
    await query_runner.connect();
    await query_runner.startTransaction();
    try {
      const product = await this.getRepository.findOne({
        where: { id },
        relations: ['category'],
      });
      if (!product) {
        throw new NotFoundException('Product not found');
      }
      let category = product.category;
      if (updateProductDto.category_id) {
        category = updateProductDto.category_id
          ? await query_runner.manager.findOneOrFail(CategoryEntity, {
              where: { id: updateProductDto.category_id },
            })
          : null;
        if (!category) {
          throw new BadRequestException('Category not found');
        }
      }
      if (!updateProductDto.images) {
        delete updateProductDto.images;
      }
      const updated_data = {
        ...product,
        ...updateProductDto,
        category,
        updated_at: Date.now(),
      };
      delete updated_data.category_id;
      await query_runner.manager.update(ProductEntity, id, updated_data);
      if (files && files.length > 0) {
        const images = await query_runner.manager.find(ProductImageEntity, {
          where: { product: { id: product.id } },
        });
        for (const image of images) {
          if (image.image && (await this.fileService.existFile(image.image))) {
            await this.fileService.deleteFile(image.image);
          }
          await query_runner.manager.delete(ProductImageEntity, image.id);
        }
        for (const file of files) {
          const new_image = await this.fileService.createFile(file);
          const product_image = query_runner.manager.create(
            ProductImageEntity,
            {
              image: new_image,
              product,
            },
          );
          await query_runner.manager.save(product_image);
        }
      }
      await query_runner.commitTransaction();
      const data = await this.getRepository.findOne({
        where: { id },
        relations: ['images', 'category'],
      });
      return {
        status_code: 200,
        message: 'success',
        data,
      };
    } catch (error) {
      await query_runner.rollbackTransaction();
      throw new BadRequestException(
        `Error on updating product: ${error.message}`,
      );
    } finally {
      await query_runner.release();
    }
  }

  async deleteProduct(id: string) {
    const query_runner = this.dataSource.createQueryRunner();
    await query_runner.connect();
    await query_runner.startTransaction();
    try {
      const product = await this.findOneById(id, { relations: ['images'] });
      const images = product.data.images;
      if (images && images.length > 0) {
        for (const image of images) {
          if (image.image && (await this.fileService.existFile(image.image))) {
            await this.fileService.deleteFile(image.image);
          }
          await query_runner.manager.delete(ProductImageEntity, image.id);
        }
      }
      await query_runner.manager.delete(ProductEntity, id);
      await query_runner.commitTransaction();
      return {
        status_code: 200,
        message: 'success',
        data: {},
      };
    } catch (error) {
      await query_runner.rollbackTransaction();
      throw new BadRequestException(
        `Error on deleting product: ${error.message}`,
      );
    } finally {
      await query_runner.release();
    }
  }
}
