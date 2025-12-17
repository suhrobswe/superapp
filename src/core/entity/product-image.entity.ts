import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity('poultry_goods_images')
export class ProductImageEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', name: 'image' })
  image: string;

  @ManyToOne(() => ProductEntity, (product) => product.images)
  product: ProductEntity;
}
