import { Repository } from 'typeorm';
import { IncomeEntity } from '../entity/income.entity';

export type IncomeRepository = Repository<IncomeEntity>;
