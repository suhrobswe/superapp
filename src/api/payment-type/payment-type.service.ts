import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PaymentTypeEntity } from 'src/core/entity/payment-type.entity';
import { PaymentTypeRepository } from 'src/core/repository/payment-type.repository';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { CreatePaymentTypeDto } from './dto/create-payment-type.dto';
import { DeepPartial } from 'typeorm';

@Injectable()
export class PaymentTypeService extends BaseService<
  CreatePaymentTypeDto,
  DeepPartial<PaymentTypeEntity>
> {
  constructor(
    @InjectRepository(PaymentTypeEntity) repository: PaymentTypeRepository,
  ) {
    super(repository);
  }

  async onModuleInit() {
    try {
      const sections = await this.getRepository.count();
      if (sections === 0) {
        await this.getRepository.save([
          {
            name: 'Cash',
            is_active: true,
          },
          {
            name: 'Card',
            is_active: true,
          },
          {
            name: 'Bank',
            is_active: true,
          },
        ]);
      }
    } catch (error) {
      throw new BadRequestException(`Error on payment types: ${error}`);
    }
  }
}
