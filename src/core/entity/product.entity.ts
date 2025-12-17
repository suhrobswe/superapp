import { BaseEntity } from 'src/common/database/BaseEntity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { ProductImageEntity } from './product-image.entity';
import { CategoryEntity } from './category.entity';
import { config } from 'src/config';

@Entity('poultry_goods')
export class ProductEntity extends BaseEntity {
  @Column({ type: 'varchar', name: 'name' })
  name: string;

  @Column({ type: 'varchar', default: config.PARRANDACHILIK_API })
  url: string;

  @Column({ type: 'varchar', name: 'description' })
  description: string;

  @Column({
    type: 'jsonb',
    nullable: true,
    transformer: {
      to: (value: any[]) => value,
      from: (value: any) => {
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch {
            return [];
          }
        }
        return value ?? [];
      },
    },
  })
  features: { title: string; description: string }[];

  @Column({ type: 'varchar', default: 'Parrandachilik', name: 'product' })
  product: string;

  @Column({ type: 'varchar', name: 'partner_id' })
  partner_id: string;

  @Column({ type: 'varchar', default: '', name: 'deactivate_url' })
  deactivate_url: string;

  @ManyToOne(() => CategoryEntity, (category) => category.products)
  @JoinColumn({ name: 'category_id', referencedColumnName: 'id' })
  category: CategoryEntity;

  @OneToMany(() => ProductImageEntity, (image) => image.product, {
    cascade: true,
  })
  images: ProductImageEntity[];
}
