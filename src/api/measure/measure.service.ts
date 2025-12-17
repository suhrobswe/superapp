import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MeasureEntity } from 'src/core/entity/measure.entity';
import { MeasureRepository } from 'src/core/repository/measure.repository';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { CreateMeasureDto } from './dto/create-measure.dto';
import { DeepPartial } from 'typeorm';

@Injectable()
export class MeasureService extends BaseService<
  CreateMeasureDto,
  DeepPartial<MeasureEntity>
> {
  constructor(@InjectRepository(MeasureEntity) repository: MeasureRepository) {
    super(repository);
  }

  async onModuleInit() {
    try {
      const sections = await this.getRepository.count();
      if (sections === 0) {
        await this.getRepository.save([
          {
            name: 'Pieces',
            is_active: true,
          },
          {
            name: 'Kg',
            is_active: true,
          },
          {
            name: 'Liter',
            is_active: true,
          },
          {
            name: 'Sm',
            is_active: true,
          },
        ]);
      }
    } catch (error) {
      throw new BadRequestException(`Error on payment types: ${error}`);
    }
  }
}
