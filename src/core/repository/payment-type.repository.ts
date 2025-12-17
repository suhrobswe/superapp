import { Repository } from 'typeorm';
import { PaymentTypeEntity } from '../entity/payment-type.entity';

export type PaymentTypeRepository = Repository<PaymentTypeEntity>;
