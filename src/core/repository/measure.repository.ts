import { Repository } from 'typeorm';
import { MeasureEntity } from '../entity/measure.entity';

export type MeasureRepository = Repository<MeasureEntity>;
