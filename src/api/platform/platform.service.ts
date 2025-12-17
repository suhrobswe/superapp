import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PlatformEntity } from 'src/core/entity/platform.entity';
import { PlatformRepository } from 'src/core/repository/platform.repository';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { CreatePlatformDto } from './dto/create-platform.dto';
import { Brackets, DeepPartial, Repository } from 'typeorm';
import { FileService } from '../file/file.service';
import { UpdatePlatformDto } from './dto/update-platform.dto';
import { UpdateCatalogueDto } from './dto/status.dto';
import { FilterProductDto } from './dto/filter-product.dto copy';
import { BannerEntity } from 'src/core/entity/banner.entity';
import { CategoryEntity } from 'src/core/entity/category.entity';
import { StoriesEntity } from 'src/core/entity/stories.entity';
import { SectionStatusEntity } from 'src/core/entity/section-status.entity';
import { ProductEntity } from 'src/core/entity/product.entity';
import { ProductRepository } from 'src/core/repository/parranda-product.repository';
import { Pager } from 'src/infrastructure/lib/pagination';

@Injectable()
export class PlatformService extends BaseService<
  CreatePlatformDto,
  DeepPartial<PlatformEntity>
> {
  constructor(
    @InjectRepository(PlatformEntity) repository: PlatformRepository,
    @InjectRepository(ProductEntity) private productRepo: ProductRepository,
    @InjectRepository(BannerEntity)
    private bannerRepo: Repository<BannerEntity>,
    @InjectRepository(CategoryEntity)
    private poultryCategoryRepo: Repository<CategoryEntity>,
    @InjectRepository(StoriesEntity)
    private storyRepo: Repository<StoriesEntity>,
    @InjectRepository(SectionStatusEntity)
    private sectionStatusRepo: Repository<SectionStatusEntity>,
    private readonly fileService: FileService,
  ) {
    super(repository);
  }

  async onModuleInit() {
    try {
      const sections = await this.sectionStatusRepo.count();
      if (sections === 0) {
        await this.sectionStatusRepo.save([
          {
            name: 'banners',
            is_active: true,
          },
          {
            name: 'categories',
            is_active: true,
          },
          {
            name: 'stories',
            is_active: true,
          },
        ]);
      }
    } catch (error) {
      throw new BadRequestException(`Error on sections status: ${error}`);
    }
  }

  async createPlatform(
    createPlatformDto: CreatePlatformDto,
    file: Express.Multer.File | any,
  ) {
    if (!file) {
      throw new BadRequestException('Please enter icon platform');
    }
    const { name, route } = createPlatformDto;
    const exist_route = await this.getRepository.findOne({
      where: { route },
    });
    if (exist_route) {
      throw new ConflictException('Route already exist');
    }
    const icon = await this.fileService.createFile(file);
    let data: any;
    try {
      data = await this.getRepository.create({ name, route, icon });
      data = await this.getRepository.save(data);
    } catch (error) {
      throw new BadRequestException(`Error on creating platform: ${error}`);
    }
    return {
      status_code: 201,
      message: 'success',
      data: {},
    };
  }

  async getCategoriesByProduct(productName: string) {
    if (productName.toLowerCase() === 'parrandachilik') {
      const categories = await this.poultryCategoryRepo.find({
        select: ['id', 'title'],
      });
      return categories;
    } else {
      throw new BadRequestException('Invalid product name');
    }
  }

  async updatePlatform(
    id: string,
    updatePlatformDto: UpdatePlatformDto,
    file?: Express.Multer.File | any,
  ) {
    const platform: PlatformEntity | any = await this.getRepository.findOne({
      where: { id },
    });
    if (!platform) {
      throw new NotFoundException('Platform not found by ID');
    }
    let icon = platform.icon;
    if (file) {
      icon = await this.fileService.createFile(file);
      if (platform.icon && (await this.fileService.existFile(platform.icon))) {
        await this.fileService.deleteFile(platform.icon);
      }
    }
    try {
      await this.getRepository.update(id, {
        ...updatePlatformDto,
        icon,
        updated_at: Date.now(),
      });
    } catch (error) {
      throw new BadRequestException(
        `Error on update platform product: ${error}`,
      );
    }
    const updated_platform = await this.getRepository.findOne({
      where: { id },
    });
    return {
      status_code: 200,
      message: 'success',
      data: updated_platform,
    };
  }

  async deletePlatform(id: string) {
    const data = await this.findOneById(id);
    try {
      await this.getRepository.delete(id);
    } catch (error) {
      throw new BadRequestException(`Error on deleting platform: ${error}`);
    }
    if (data.data.icon && (await this.fileService.existFile(data.data.icon))) {
      await this.fileService.deleteFile(data.data.icon);
    }
    return {
      status_code: 200,
      message: 'success',
      data: {},
    };
  }

  async getProducts(id: string) {
    const product = await this.getRepository.findOne({ where: { id } });
    if (product || product?.name.toLowerCase() === 'parrandachilik') {
      const sections = await this.sectionStatusRepo.find();
      const banners = await this.bannerRepo.find({
        take: 3,
        order: { created_at: 'DESC' },
      });
      const categories = await this.poultryCategoryRepo.find({
        take: 3,
        order: { created_at: 'DESC' },
      });
      const stories = await this.storyRepo.find({
        take: 3,
        order: { created_at: 'DESC' },
      });
      return {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 1,
            name: 'Banners',
            is_active: sections.find((section) => section.name === 'banners')
              ?.is_active,
            route: '/banners',
            items: banners.map((b) => b.media),
            number: await this.bannerRepo.count(),
          },
          {
            id: 2,
            name: 'Categories',
            is_active: sections.find((section) => section.name === 'categories')
              ?.is_active,
            route: '/categories',
            items: categories.map((c) => c.photo),
            number: await this.poultryCategoryRepo.count(),
          },
          {
            id: 3,
            name: 'Stories',
            is_active: sections.find((section) => section.name === 'stories')
              ?.is_active,
            route: '/stories',
            items: stories.map((s) => s.thumbnail),
            number: await this.storyRepo.count(),
          },
        ],
      };
    } else {
      throw new NotFoundException('Product not found');
    }
  }

  async updateStatusProduct(name: string, dto: UpdateCatalogueDto) {
    try {
      const section = await this.sectionStatusRepo.findOne({
        where: { name },
      });
      if (!section) {
        throw new NotFoundException('Section not found');
      }
      section.is_active = dto.is_active;
      await this.sectionStatusRepo.save(section);
      return {
        status_code: 200,
        message: 'success',
        data: section,
      };
    } catch (error) {
      throw new BadRequestException(
        `Error on updating status: ${error.message}`,
      );
    }
  }

  async getGoods(filterDto: FilterProductDto) {
    try {
      const { search, page = 1 } = filterDto;
      const queryBuilder = this.productRepo
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.images', 'images')
        .leftJoin('product.category', 'category');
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
      if (filterDto.partner_id) {
        const partners = filterDto.partner_id.split('%');
        if (partners.length > 0) {
          queryBuilder.andWhere('product.partner_id IN (:...partners)', {
            partners,
          });
        }
      }
      const take = 30;
      const skip = (Math.max(+page, 1) - 1) * take;
      const [data, count] = await queryBuilder
        .orderBy('product.created_at', 'DESC')
        .take(take)
        .skip(skip)
        .getManyAndCount();
      if (
        filterDto.product &&
        filterDto?.product?.toLowerCase() != 'parrandachilik'
      ) {
        return {
          statusCode: 200,
          message: 'success',
          data: [],
        };
      } else {
        const imageExtensions = ['jpeg', 'jpg', 'png', 'svg', 'heic', 'webp'];
        const formatted = data.map((item) => ({
          id: item.id,
          name: item.name,
          image: item.images?.find((file: any) => {
            const ext = file.image?.split('.').pop().toLowerCase();
            return imageExtensions.includes(ext);
          })?.image,
          is_active: item.is_active,
        }));
        return Pager.of(formatted, count, take, +page, 200, 'success');
      }
    } catch (error) {
      console.error(`Error on get goods: ${error.message}`);
      throw new BadRequestException('Failed to get goods');
    }
  }

  async getGoodsById(id: string) {
    try {
      const product = await this.productRepo
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.images', 'images')
        .leftJoinAndSelect('product.category', 'category')
        .where('product.id = :id', { id })
        .getOne();
      if (!product) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }
      return {
        statusCode: 200,
        message: 'success',
        data: product,
      };
    } catch (error) {
      console.error(`Error on getById: ${error.message}`);
      throw new BadRequestException('Failed to get product by ID');
    }
  }
}
