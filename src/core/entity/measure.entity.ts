import { Column, Entity } from 'typeorm';
import { BaseEntity } from 'src/common/database/BaseEntity';

@Entity('measure')
export class MeasureEntity extends BaseEntity {
  @Column({ type: 'varchar', name: 'name' })
  name: string;
}
