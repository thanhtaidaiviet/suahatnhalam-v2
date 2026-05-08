import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrdersController } from './orders.controller';
import { CheckoutController } from './checkout.controller';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { CartModule } from '../cart/cart.module';
import { ProductsModule } from '../products/products.module';
import { TelegramService } from '../../common/services/telegram.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order]),
    CartModule,
    ProductsModule,
  ],
  controllers: [OrdersController, CheckoutController],
  providers: [OrdersService, OrdersRepository, TelegramService],
  exports: [OrdersService],
})
export class OrdersModule {}
