import { Entity, Column } from 'typeorm';
import { BaseEntity } from 'src/common/database/BaseEntity';

@Entity('income')
export class IncomeEntity extends BaseEntity {
  @Column({ type: 'varchar', default: 'Parrandachilik', name: 'product' })
  product: string;

  @Column({ type: 'varchar', name: 'goods_id' })
  goods_id: string;

  @Column({ type: 'int', name: 'quantity' })
  quantity: number;

  @Column({ type: 'decimal', name: 'price' })
  price: number;

  @Column({ type: 'varchar', name: 'measure' })
  measure: string;

  @Column({ type: 'text', array: true, name: 'payment_type' })
  payment_types: string[];
}
