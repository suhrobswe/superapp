import { Module } from '@nestjs/common';
import { MeasureService } from './measure.service';
import { MeasureController } from './measure.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeasureEntity } from 'src/core/entity/measure.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MeasureEntity])],
  controllers: [MeasureController],
  providers: [MeasureService],
})
export class MeasureModule {}
