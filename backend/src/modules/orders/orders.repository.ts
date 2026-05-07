import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { CreateOrderDto } from './dto/order.dto';

@Injectable()
export class OrdersRepository {
  constructor(@InjectRepository(Order) private ordersRepo: Repository<Order>) {}

  async create(data: any): Promise<Order> {
    const order = this.ordersRepo.create();
    Object.assign(order, data);
    return this.ordersRepo.save(order);
  }

  async findById(id: string): Promise<Order> {
    const order = await this.ordersRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async findByUserId(userId: string, skip = 0, limit = 10) {
    const qb = this.ordersRepo
      .createQueryBuilder('o')
      .where('o.userId = :userId', { userId })
      .orderBy('o.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, skip, limit };
  }

  async update(id: string, data: any): Promise<Order> {
    const order = await this.ordersRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    Object.assign(order, data);
    return this.ordersRepo.save(order);
  }

  async findAll(skip = 0, limit = 10) {
    const qb = this.ordersRepo
      .createQueryBuilder('o')
      .orderBy('o.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, skip, limit };
  }
}
