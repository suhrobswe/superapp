import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateIncomeDto } from './dto/create-income.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { IncomeEntity } from 'src/core/entity/income.entity';
import { IncomeRepository } from 'src/core/repository/income.repository';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { DeepPartial } from 'typeorm';
import { ProductEntity } from 'src/core/entity/product.entity';
import { Pager } from 'src/infrastructure/lib/pagination';
import { ProductRepository } from 'src/core/repository/parranda-product.repository';
import { FilterDto } from 'src/common/dto/filter.dto';

@Injectable()
export class IncomeService extends BaseService<
  CreateIncomeDto,
  DeepPartial<IncomeEntity>
> {
  constructor(
    @InjectRepository(IncomeEntity) repository: IncomeRepository,
    @InjectRepository(ProductEntity)
    private productRepository: ProductRepository,
  ) {
    super(repository);
  }

  async getAllIncomes(id: string, filterDto: FilterDto) {
    try {
      const { search, page = 1, page_size = 10 } = filterDto;
      const [incomes, total_elements] = await this.getRepository.findAndCount({
        order: { created_at: 'DESC' },
      });
      const goodsIds = [...new Set(incomes.map((income) => income.goods_id))];
      const productQuery = this.productRepository
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.images', 'images')
        .where('product.id IN (:...ids)', { ids: goodsIds })
        .andWhere('product.partner_id = :partnerId', { partnerId: id });
      if (search) {
        productQuery.andWhere('product.name ILIKE :search', {
          search: `%${search}%`,
        });
      }
      const products = await productQuery.getMany();
      const productsMap = new Map<string, ProductEntity>();
      products.forEach((p) => productsMap.set(p.id, p));
      const data = incomes
        .map((income: any) => {
          const product = productsMap.get(income.goods_id);
          if (!product) return null;
          return {
            id: income.id,
            goods_id: income.goods_id,
            quantity: income.quantity,
            price: income.price,
            measure: income.measure,
            is_active: income.is_active,
            payment_types: income.payment_types,
            created_at: income.created_at,
            product: {
              id: product.id,
              name: product.name,
              description: product.description,
              url: product.url,
              features: product.features,
              product: product.product,
              partner_id: product.partner_id,
              is_active: product.is_active,
              deactivate_url: product.deactivate_url,
              images:
                product.images?.map((img) => ({
                  id: img.id,
                  image: img.image,
                })) || [],
            },
          };
        })
        .filter((item) => item !== null);

      return Pager.of(
        data,
        data.length,
        page_size ?? 10,
        page ?? 1,
        200,
        'success',
      );
    } catch (error) {
      console.log(error);
      throw new BadRequestException(
        `Failed to fetch incomes: ${error.message}`,
      );
    }
  }

  async getIncomeById(id: string) {
    try {
      const income = await this.getRepository.findOne({
        where: { id },
      });
      if (!income) {
        throw new NotFoundException(`Income with id ${id} not found`);
      }
      const product = await this.productRepository
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.images', 'images')
        .where('product.id = :id', { id: income.goods_id })
        .getOne();
      const result = {
        id: income.id,
        goods_id: income.goods_id,
        quantity: income.quantity,
        price: income.price,
        measure: income.measure,
        payment_types: income.payment_types,
        is_active: income.is_active,
        created_at: income.created_at,
        product: product
          ? {
              id: product.id,
              name: product.name,
              description: product.description,
              url: product.url,
              features: product.features,
              product: product.product,
              partner_id: product.partner_id,
              is_active: product.is_active,
              deactivate_url: product.deactivate_url,
              images:
                product.images?.map((img) => ({
                  id: img.id,
                  image: img.image,
                })) || [],
            }
          : null,
      };
      return {
        data: result,
        status_code: 200,
        message: 'success',
      };
    } catch (error) {
      throw new BadRequestException(
        `Failed to fetch income by id: ${error.message}`,
      );
    }
  }
}
