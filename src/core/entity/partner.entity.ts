import { BaseEntity } from 'src/common/database/BaseEntity';
import { StatusPartner } from 'src/common/enum';
import { Column, Entity } from 'typeorm';

@Entity('partners')
export class PartnerEntity extends BaseEntity {
  @Column({ type: 'varchar', default: 'partner', name: 'role' })
  role: string;

  @Column({ type: 'varchar', name: 'phone_number', unique: true })
  phone_number: string;

  @Column({ type: 'varchar', name: 'password' })
  password: string;

  @Column({ type: 'varchar', name: 'email', nullable: true })
  email: string;

  @Column({ type: 'varchar', name: 'company_name', unique: true })
  company_name: string;

  @Column({ type: 'enum', enum: StatusPartner, name: 'status' })
  status: StatusPartner;

  @Column({ type: 'varchar', name: 'address', unique: true })
  address: string;

  @Column({ type: 'varchar', name: 'inn', unique: true })
  inn: string;

  @Column({ type: 'varchar', name: 'mfo', unique: true })
  mfo: string;

  @Column({ type: 'varchar', name: 'ceo_info', unique: true })
  ceo_info: string;

  @Column({ type: 'varchar', name: 'company_card', unique: true })
  company_card: string;

  @Column({ type: 'varchar', name: 'settlement_account', unique: true })
  settlement_account: string;

  @Column({ type: 'varchar', name: 'logo', nullable: true })
  logo: string;

  @Column({ type: 'varchar', name: 'instagram', nullable: true })
  instagram: string;

  @Column({ type: 'varchar', name: 'telegram', nullable: true })
  telegram: string;

  @Column({ type: 'varchar', name: 'facebook', nullable: true })
  facebook: string;
}
