import { BadRequestException, Injectable } from '@nestjs/common';
import { CartRepository } from './cart.repository';
import { ProductsService } from '../products/products.service';
import { AddToCartDto, BuildCartDto } from './dto/cart.dto';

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

  async buildCart(buildCartDto: BuildCartDto) {
    const sourceItems = buildCartDto.items?.length
      ? buildCartDto.items
      : buildCartDto.userId
        ? (await this.cartRepository.findByUserId(buildCartDto.userId)).items
        : [];

    if (!sourceItems.length) {
      throw new BadRequestException('Items are required');
    }

    const items: Array<{
      productId: string;
      productName: string;
      quantity: number;
      priceAtTime: number;
      subtotal: number;
      image?: string;
    }> = [];

    for (const item of sourceItems) {
      const product = await this.productsService.findById(item.productId);
      const quantity = Number(item.quantity || 0);

      if (!product || quantity <= 0) {
        throw new BadRequestException('Each item must include productId and quantity > 0');
      }

      if (product.stock < quantity) {
        throw new BadRequestException(`${product.name} is out of stock`);
      }

      const priceAtTime = Number(product.price);
      items.push({
        productId: product.id,
        productName: product.name,
        quantity,
        priceAtTime,
        subtotal: priceAtTime * quantity,
        image: (product as any).image || product.images?.[0]?.url,
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const tax = subtotal * 0.08;
    const shipping = 10;
    const total = subtotal + tax + shipping;

    if (buildCartDto.userId) {
      await this.cartRepository.replaceItems(
        buildCartDto.userId,
        items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          priceAtTime: item.priceAtTime,
        })),
      );
    }

    return {
      userId: buildCartDto.userId || null,
      items,
      subtotal,
      tax,
      shipping,
      total,
    };
  }

  async calculateTotal(userId: string): Promise<number> {
    const cart = await this.cartRepository.findByUserId(userId);
    return cart.items.reduce((total, item) => {
      return total + item.priceAtTime * item.quantity;
    }, 0);
  }
}
