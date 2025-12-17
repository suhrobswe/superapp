import { BaseEntity } from 'src/common/database/BaseEntity';
import { Column, Entity } from 'typeorm';

@Entity('poultry_stories')
export class StoriesEntity extends BaseEntity {
  @Column({ type: 'varchar', name: 'thumbnail' })
  thumbnail: string;

  @Column({ type: 'varchar', name: 'story' })
  story: string;

  @Column({ type: 'varchar', name: 'headline' })
  headline: string;

  @Column({ type: 'text', name: 'description' })
  description: string;

  @Column({ type: 'varchar', name: 'button1' })
  button1: string;

  @Column({ type: 'varchar', name: 'button2' })
  button2: string;
}
