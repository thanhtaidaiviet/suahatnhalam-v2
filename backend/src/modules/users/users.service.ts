import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.usersRepository.findByEmail(createUserDto.email);
    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }
    const user = await this.usersRepository.create(createUserDto);
    return this.toResponseDto(user);
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    return this.toResponseDto(user);
  }

  async findByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  async findByEmailWithPassword(email: string) {
    return this.usersRepository.findByEmailWithPassword(email);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.usersRepository.update(id, updateUserDto);
    return this.toResponseDto(user);
  }

  async delete(id: string): Promise<void> {
    await this.usersRepository.delete(id);
  }

  async findAll(skip = 0, limit = 10) {
    const [users, total] = await Promise.all([
      this.usersRepository.findAll(skip, limit),
      this.usersRepository.countAll(),
    ]);
    return {
      data: users.map((user) => this.toResponseDto(user)),
      total,
      skip,
      limit,
    };
  }

  async addToWishlist(userId: string, productId: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.addToWishlist(userId, productId);
    return this.toResponseDto(user);
  }

  async removeFromWishlist(userId: string, productId: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.removeFromWishlist(userId, productId);
    return this.toResponseDto(user);
  }

  private toResponseDto(user: any): UserResponseDto {
    const dto = new UserResponseDto();
    dto._id = user.id;
    dto.email = user.email;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.phone = user.phone;
    dto.role = user.role;
    dto.status = user.status;
    dto.avatar = user.avatar;
    dto.addresses = user.addresses;
    dto.wishlist = user.wishlist;
    dto.lastLogin = user.lastLogin;
    dto.createdAt = user.createdAt;
    dto.updatedAt = user.updatedAt;
    return dto;
  }
}
