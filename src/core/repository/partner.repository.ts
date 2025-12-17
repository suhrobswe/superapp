import { Repository } from 'typeorm';
import { PartnerEntity } from '../entity/partner.entity';

export type PartnerRepository = Repository<PartnerEntity>;
