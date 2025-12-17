import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('section_status')
export class SectionStatusEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', name: 'name' })
  name: string;

  @Column({ default: true, name: 'is_active' })
  is_active: boolean;
}
