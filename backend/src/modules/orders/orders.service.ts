import { Injectable, BadRequestException } from '@nestjs/common';
import { OrdersRepository } from './orders.repository';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { CreateOrderDto } from './dto/order.dto';
import { TelegramService } from '../../common/services/telegram.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly cartService: CartService,
    private readonly productsService: ProductsService,
    private readonly telegramService: TelegramService,
  ) {}

  async createOrder(userId: string, createOrderDto: CreateOrderDto) {
    // Get cart items
    const cart = await this.cartService.getCart(userId);
    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    const itemsForOrder: Array<any> = [];

    // Validate stock
    for (const item of cart.items) {
      const product = await this.productsService.findById(item.productId.toString());
      if (product.stock < item.quantity) {
        throw new BadRequestException(`${product.name} is out of stock`);
      }

      itemsForOrder.push({
        productId: item.productId,
        productName: product.name,
        quantity: item.quantity,
        pricePerUnit: item.priceAtTime,
        subtotal: item.priceAtTime * item.quantity,
      });
    }

    // Calculate totals
    const subtotal = cart.items.reduce((sum, item) => {
      return sum + item.priceAtTime * item.quantity;
    }, 0);
    const tax = subtotal * 0.08;
    const shipping = 10;
    const total = subtotal + tax + shipping;

    // Create order
    const order = await this.ordersRepository.create({
      userId,
      orderNumber: this.generateOrderNumber(),
      items: itemsForOrder,
      shippingAddress: createOrderDto.shippingAddress,
      billingAddress: createOrderDto.billingAddress || createOrderDto.shippingAddress,
      subtotal,
      tax,
      shipping,
      total,
      paymentStatus: 'pending',
      status: 'pending',
      notes: createOrderDto.notes,
    });

    await this.telegramService.sendMessage(this.formatOrderMessage(order, 'NEW ORDER'));
    return order;
  }

  async createGuestOrder(createOrderDto: CreateOrderDto) {
    if (!createOrderDto.items || createOrderDto.items.length === 0) {
      throw new BadRequestException('Items are required');
    }

    const itemsForOrder: Array<any> = [];

    // Validate stock + compute from current product prices
    for (const item of createOrderDto.items) {
      const productId = item?.productId;
      const quantity = Number(item?.quantity || 0);
      if (!productId || quantity <= 0) {
        throw new BadRequestException('Invalid items');
      }

      const product = await this.productsService.findById(productId.toString());
      if (!product || product.stock < quantity) {
        throw new BadRequestException(`${product?.name || 'Product'} is out of stock`);
      }

      const pricePerUnit = Number(product.price);
      itemsForOrder.push({
        productId,
        productName: product.name,
        quantity,
        pricePerUnit,
        subtotal: pricePerUnit * quantity,
      });
    }

    const subtotal = itemsForOrder.reduce((sum, i) => sum + i.subtotal, 0);
    const tax = subtotal * 0.08;
    const shipping = 10;
    const total = subtotal + tax + shipping;

    const order = await this.ordersRepository.create({
      userId: null,
      orderNumber: this.generateOrderNumber(),
      items: itemsForOrder,
      shippingAddress: createOrderDto.shippingAddress,
      billingAddress: createOrderDto.billingAddress || createOrderDto.shippingAddress,
      subtotal,
      tax,
      shipping,
      total,
      paymentStatus: 'pending',
      status: 'pending',
      notes: createOrderDto.notes,
    });

    await this.telegramService.sendMessage(this.formatOrderMessage(order, 'NEW GUEST ORDER'));
    return order;
  }

  async getOrderById(id: string) {
    return this.ordersRepository.findById(id);
  }

  async getUserOrders(userId: string, skip = 0, limit = 10) {
    return this.ordersRepository.findByUserId(userId, skip, limit);
  }

  async getAllOrders(skip = 0, limit = 10) {
    return this.ordersRepository.findAll(skip, limit);
  }

  async updateOrderStatus(id: string, status: string, trackingNumber?: string) {
    return this.ordersRepository.update(id, {
      status,
      ...(trackingNumber && { trackingNumber }),
    });
  }

  async confirmPayment(orderId: string) {
    const order = await this.ordersRepository.findById(orderId);

    // Reduce stock
    for (const item of order.items) {
      await this.productsService.reduceStock(
        item.productId.toString(),
        item.quantity,
      );
    }

    // Update order
    await this.ordersRepository.update(orderId, {
      paymentStatus: 'completed',
      status: 'confirmed',
    });

    // Clear cart
    if (order.userId) {
      await this.cartService.clearCart(order.userId.toString());
    }

    return this.ordersRepository.findById(orderId);
  }

  private generateOrderNumber(): string {
    return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
  }

  private escapeHtml(value: any) {
    const s = String(value ?? '');
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private formatOrderMessage(order: any, title: string) {
    const items = Array.isArray(order?.items) ? order.items : [];
    const itemLines = items
      .map((i: any) => {
        const name = this.escapeHtml(i?.productName || i?.name || 'Item');
        const qty = Number(i?.quantity || 0);
        const subtotal = Number(i?.subtotal ?? 0);
        return `- ${name} x${qty} = ${subtotal}`;
      })
      .join('\n');

    const shipping = order?.shippingAddress || {};
    const shippingText = [
      this.escapeHtml(shipping?.fullName),
      this.escapeHtml(shipping?.phone),
      this.escapeHtml(shipping?.addressLine1),
      this.escapeHtml(shipping?.addressLine2),
      this.escapeHtml(shipping?.ward),
      this.escapeHtml(shipping?.district),
      this.escapeHtml(shipping?.city),
      this.escapeHtml(shipping?.province),
      this.escapeHtml(shipping?.country),
    ]
      .filter((x) => x && x !== '')
      .join(', ');

    return [
      `<b>${this.escapeHtml(title)}</b>`,
      `Order: <b>${this.escapeHtml(order?.orderNumber || order?.id || '')}</b>`,
      order?.userId
        ? `UserId: <code>${this.escapeHtml(order.userId)}</code>`
        : 'UserId: <i>guest</i>',
      '',
      itemLines ? `<b>Items</b>\n${itemLines}` : '',
      '',
      `<b>Total</b>: ${Number(order?.total ?? 0)}`,
      shippingText ? `<b>Ship to</b>: ${shippingText}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
}
