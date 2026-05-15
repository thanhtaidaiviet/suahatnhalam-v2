import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/order.dto';

@ApiTags('Checkout')
@Controller(['checkout', 'api/checkout'])
export class CheckoutController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Post()
  async checkout(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.createOrder(createOrderDto);
  }
}
