import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { DeepPartial } from 'typeorm';
import { OrderEntity } from 'src/core/entity/order.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderRepository } from 'src/core/repository/order.repository';

@Injectable()
export class OrderService extends BaseService<
  CreateOrderDto,
  DeepPartial<OrderEntity>
> {
  constructor(@InjectRepository(OrderEntity) repository: OrderRepository) {
    super(repository);
  }
}
