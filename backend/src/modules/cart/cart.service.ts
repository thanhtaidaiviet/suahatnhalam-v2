import { Injectable } from '@nestjs/common';
import { CartRepository } from './cart.repository';
import { ProductsService } from '../products/products.service';
import { AddToCartDto } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productsService: ProductsService,
  ) {}

  async getCart(userId: string) {
    return this.cartRepository.findByUserId(userId);
  }

  async addItem(userId: string, addToCartDto: AddToCartDto) {
    const product = await this.productsService.findById(addToCartDto.productId);
    
    if (!product || product.stock < addToCartDto.quantity) {
      throw new Error('Product not available or insufficient stock');
    }

    return this.cartRepository.addItem(
      userId,
      addToCartDto.productId,
      addToCartDto.quantity,
      product.price,
    );
  }

  async updateItem(userId: string, productId: string, quantity: number) {
    return this.cartRepository.updateItem(userId, productId, quantity);
  }

  async removeItem(userId: string, productId: string) {
    return this.cartRepository.removeItem(userId, productId);
  }

  async clearCart(userId: string) {
    return this.cartRepository.clear(userId);
  }

  async calculateTotal(userId: string): Promise<number> {
    const cart = await this.cartRepository.findByUserId(userId);
    return cart.items.reduce((total, item) => {
      return total + item.priceAtTime * item.quantity;
    }, 0);
  }
}
