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

  async createOrder(createOrderDto: CreateOrderDto) {
    const sourceItems = createOrderDto.items?.length
      ? createOrderDto.items
      : createOrderDto.userId
        ? (await this.cartService.getCart(createOrderDto.userId)).items
        : [];

    if (!sourceItems.length) {
      throw new BadRequestException('Items are required');
    }

    const itemsForOrder: Array<any> = [];

    // Validate stock + compute from current product prices
    for (const item of sourceItems) {
      const productId = item?.productId || item?.id || item?._id;
      const quantity = Number(item?.quantity || 0);
      if (!productId || quantity <= 0) {
        throw new BadRequestException('Each item must include productId and quantity > 0');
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
    const tax = 0;
    const shipping = 0;
    const total = subtotal + tax + shipping;

    const order = await this.ordersRepository.create({
      userId: createOrderDto.userId || null,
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
      paymentMethod: (createOrderDto as any).paymentMethod,
    });

    await this.telegramService.sendMessage(
      this.formatOrderMessage(order, createOrderDto.userId ? 'NEW ORDER' : 'NEW ORDER'),
    );

    if (createOrderDto.userId) {
      await this.cartService.clearCart(createOrderDto.userId);
    }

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
    // Handle both old format (addressLine1, ward, district) and new format (street, city, state)
    const shippingText = [
      this.escapeHtml(shipping?.fullName),
      this.escapeHtml(shipping?.phone),
      this.escapeHtml(shipping?.email),
      this.escapeHtml(shipping?.street || shipping?.addressLine1),
      this.escapeHtml(shipping?.addressLine2),
      this.escapeHtml(shipping?.ward),
      this.escapeHtml(shipping?.zipCode),
      this.escapeHtml(shipping?.city || shipping?.district),
      this.escapeHtml(shipping?.state || shipping?.province),
      this.escapeHtml(shipping?.country),
    ]
      .filter((x) => x && x !== '')
      .join(', ');

    const notesText = order?.notes ? this.escapeHtml(order.notes) : null;

    return [
      `<b>${this.escapeHtml(title)}</b>`,
      `Order: <b>${this.escapeHtml(order?.orderNumber || order?.id || '')}</b>`,
      order?.userId
        ? `UserId: <code>${this.escapeHtml(order.userId)}</code>`
        : 'UserId: <i>guest</i>',
      '',
      itemLines ? `<b>Items</b>\n${itemLines}` : '',
      '',
      `<b>Total</b>: <b>${Number(order?.total ?? 0).toFixed(2)}</b>`,
      `<b>Payment</b>: ${this.escapeHtml(order?.paymentMethod || 'cod')}`,
      shippingText ? `<b>Ship to</b>: ${shippingText}` : '',
      notesText ? `<b>Notes</b>: ${notesText}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
}
