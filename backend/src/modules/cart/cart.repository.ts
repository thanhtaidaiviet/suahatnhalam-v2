import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';

@Injectable()
export class CartRepository {
  constructor(@InjectRepository(Cart) private cartsRepo: Repository<Cart>) {}

  async findByUserId(userId: string): Promise<Cart> {
    let cart = await this.cartsRepo.findOne({ where: { userId } });
    if (!cart) {
      cart = this.cartsRepo.create({ userId, items: [] });
      cart = await this.cartsRepo.save(cart);
    }
    return cart;
  }

  async addItem(userId: string, productId: string, quantity: number, price: number): Promise<Cart> {
    const cart = await this.findByUserId(userId);
    const existingItem = cart.items.find((i) => i.productId.toString() === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productId,
        quantity,
        priceAtTime: price,
      });
    }

    return this.cartsRepo.save(cart);
  }

  async replaceItems(
    userId: string,
    items: Array<{ productId: string; quantity: number; priceAtTime: number }>,
  ): Promise<Cart> {
    const cart = await this.findByUserId(userId);
    cart.items = items;
    return this.cartsRepo.save(cart);
  }

  async updateItem(userId: string, productId: string, quantity: number): Promise<Cart> {
    const cart = await this.findByUserId(userId);
    const item = cart.items.find((i) => i.productId.toString() === productId);

    if (!item) {
      throw new NotFoundException('Item not found in cart');
    }

    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => i.productId.toString() !== productId);
    } else {
      item.quantity = quantity;
    }

    return this.cartsRepo.save(cart);
  }

  async removeItem(userId: string, productId: string): Promise<Cart> {
    const cart = await this.findByUserId(userId);
    cart.items = cart.items.filter((i) => i.productId.toString() !== productId);
    return this.cartsRepo.save(cart);
  }

  async clear(userId: string): Promise<Cart> {
    let cart = await this.findByUserId(userId);
    cart.items = [];
    return this.cartsRepo.save(cart);
  }
}
