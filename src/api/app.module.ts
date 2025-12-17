import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from 'src/config';
import { UserModule } from './user/user.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { resolve } from 'path';
import { FileModule } from './file/file.module';
import { PlatformModule } from './platform/platform.module';
import { AdminModule } from './admin/admin.module';
import { CacheModule } from '@nestjs/cache-manager';
import { JwtModule } from '@nestjs/jwt';
import { PartnerModule } from './partner/partner.module';
import { PaymentTypeModule } from './payment-type/payment-type.module';
import { MeasureModule } from './measure/measure.module';
import { ProductModule } from './product/product.module';
import { IncomeModule } from './income/income.module';
import { OrderModule } from './order/order.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: config.DB_URL,
      entities: ['dist/core/entity/*.entity{.ts,.js}'],
      synchronize: true,
      autoLoadEntities: true,
    }),
    ServeStaticModule.forRoot({
      rootPath: resolve(__dirname, '..', '..', '..', 'base'),
      serveRoot: '/api/v1/base',
    }),
    CacheModule.register({ isGlobal: true }),
    JwtModule.register({ global: true }),
    AdminModule,
    FileModule,
    PlatformModule,
    UserModule,
    PartnerModule,
    PaymentTypeModule,
    MeasureModule,
    ProductModule,
    IncomeModule,
    OrderModule,
  ],
})
export class AppModule {}
