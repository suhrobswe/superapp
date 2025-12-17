import { Column, Entity } from 'typeorm';
import { BaseEntity } from 'src/common/database/BaseEntity';

@Entity('payment_type')
export class PaymentTypeEntity extends BaseEntity {
  @Column({ type: 'varchar', name: 'name' })
  name: string;
}
