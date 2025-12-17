import { BaseEntity } from 'src/common/database/BaseEntity';
import { Column, Entity, OneToMany } from 'typeorm';
import { ProductEntity } from './product.entity';

@Entity('poultry_categories')
export class CategoryEntity extends BaseEntity {
  @Column({ type: 'varchar', name: 'photo' })
  photo: string;

  @Column({ type: 'varchar', name: 'title' })
  title: string;

  @OneToMany(() => ProductEntity, (product) => product.category, {
    cascade: true,
  })
  products: ProductEntity[];
}
