import { Column, Entity } from 'typeorm';
import { BaseEntity } from 'src/common/database/BaseEntity';
import { OrderStatus } from 'src/common/enum';

@Entity('order')
export class OrderEntity extends BaseEntity {
  @Column({
    type: 'int',
    name: 'order_id',
    unique: true,
    generated: 'increment',
  })
  order_id: number;

  @Column({ type: 'varchar', name: 'customer' })
  customer: string;

  @Column({ type: 'enum', enum: OrderStatus, name: 'status' })
  status: OrderStatus;

  @Column({ type: 'varchar', name: 'product' })
  product: string;

  @Column({ type: 'varchar', name: 'count' })
  count: string;

  @Column({ type: 'decimal', name: 'price' })
  price: number;
}
