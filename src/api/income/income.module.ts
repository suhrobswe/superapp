import { Module } from '@nestjs/common';
import { IncomeService } from './income.service';
import { IncomeController } from './income.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IncomeEntity } from 'src/core/entity/income.entity';
import { ProductEntity } from 'src/core/entity/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([IncomeEntity, ProductEntity])],
  controllers: [IncomeController],
  providers: [IncomeService],
})
export class IncomeModule {}
