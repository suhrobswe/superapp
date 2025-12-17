import { Module } from '@nestjs/common';
import { PlatformService } from './platform.service';
import { PlatformController } from './platform.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlatformEntity } from 'src/core/entity/platform.entity';
import { FileModule } from '../file/file.module';
import { BannerEntity } from 'src/core/entity/banner.entity';
import { CategoryEntity } from 'src/core/entity/category.entity';
import { StoriesEntity } from 'src/core/entity/stories.entity';
import { SectionStatusEntity } from 'src/core/entity/section-status.entity';
import { ProductEntity } from 'src/core/entity/product.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PlatformEntity,
      BannerEntity,
      CategoryEntity,
      StoriesEntity,
      SectionStatusEntity,
      ProductEntity,
    ]),
    FileModule,
  ],
  controllers: [PlatformController],
  providers: [PlatformService],
})
export class PlatformModule {}
