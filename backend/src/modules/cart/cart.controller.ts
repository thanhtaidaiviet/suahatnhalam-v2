import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, HttpCode } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { CartService } from './cart.service';
import { AddToCartDto, BuildCartDto, UpdateCartItemDto } from './dto/cart.dto';

@ApiTags('Cart')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller(['cart', 'api/cart'])
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Public()
  @Post()
  async buildCart(@Body() buildCartDto: BuildCartDto) {
    return this.cartService.buildCart(buildCartDto);
  }

  @Get()
  async getCart(@CurrentUser() user: any) {
    const userId = user?.id ?? user?._id;
    return this.cartService.getCart(userId);
  }

  @Post('items')
  async addItem(@CurrentUser() user: any, @Body() addToCartDto: AddToCartDto) {
    const userId = user?.id ?? user?._id;
    return this.cartService.addItem(userId, addToCartDto);
  }

  @Put('items/:productId')
  async updateItem(
    @CurrentUser() user: any,
    @Param('productId') productId: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ) {
    const userId = user?.id ?? user?._id;
    return this.cartService.updateItem(userId, productId, updateCartItemDto.quantity);
  }

  @Delete('items/:productId')
  @HttpCode(204)
  async removeItem(@CurrentUser() user: any, @Param('productId') productId: string) {
    const userId = user?.id ?? user?._id;
    return this.cartService.removeItem(userId, productId);
  }

  @Delete()
  @HttpCode(204)
  async clearCart(@CurrentUser() user: any) {
    const userId = user?.id ?? user?._id;
    return this.cartService.clearCart(userId);
  }
}
