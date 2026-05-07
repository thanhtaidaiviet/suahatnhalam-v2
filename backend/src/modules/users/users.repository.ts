import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersRepository {
  constructor(@InjectRepository(User) private usersRepo: Repository<User>) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

    const user = this.usersRepo.create({
      ...createUserDto,
      email: createUserDto.email.toLowerCase().trim(),
      password: hashedPassword,
    });
    return this.usersRepo.save(user);
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { email: email.toLowerCase().trim() } });
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepo
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.email = :email', { email: email.toLowerCase().trim() })
      .getOne();
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    if ((updateUserDto as any).password) {
      const salt = await bcrypt.genSalt(12);
      user.password = await bcrypt.hash((updateUserDto as any).password, salt);
    }

    Object.assign(user, updateUserDto);
    return this.usersRepo.save(user);
  }

  async delete(id: string): Promise<void> {
    const result = await this.usersRepo.delete({ id });
    if (!result.affected) throw new NotFoundException('User not found');
  }

  async findAll(skip = 0, limit = 10): Promise<User[]> {
    return this.usersRepo.find({
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
  }

  async countAll(): Promise<number> {
    return this.usersRepo.count();
  }

  async addToWishlist(userId: string, productId: string): Promise<User> {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    user.wishlist = Array.from(new Set([...(user.wishlist || []), productId]));
    return this.usersRepo.save(user);
  }

  async removeFromWishlist(userId: string, productId: string): Promise<User> {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    user.wishlist = (user.wishlist || []).filter((p) => p !== productId);
    return this.usersRepo.save(user);
  }
}
