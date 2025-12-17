import { BaseEntity } from 'src/common/database/BaseEntity';
import { Column, Entity } from 'typeorm';

@Entity('poultry_banners')
export class BannerEntity extends BaseEntity {
  @Column({ type: 'varchar', name: 'media' })
  media: string;

  @Column({ type: 'varchar', name: 'title' })
  title: string;

  @Column({ type: 'timestamp', name: 'end_time' })
  end_time: Date;
}
