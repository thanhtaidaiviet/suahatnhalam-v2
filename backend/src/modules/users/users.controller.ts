import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller(['users', 'api/users'])
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtGuard)
  @ApiResponse({ status: 200, type: UserResponseDto })
  async getProfile(@CurrentUser() user: any): Promise<UserResponseDto> {
    const userId = user?.id ?? user?._id;
    return this.usersService.findById(userId);
  }

  @Put('profile')
  @UseGuards(JwtGuard)
  @ApiResponse({ status: 200, type: UserResponseDto })
  async updateProfile(
    @CurrentUser() user: any,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const userId = user?.id ?? user?._id;
    return this.usersService.update(userId, updateUserDto);
  }

  @Get()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('admin')
  @ApiResponse({ status: 200 })
  async getAll(
    @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.usersService.findAll(skip, limit);
  }

  @Get(':id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('admin')
  @ApiResponse({ status: 200, type: UserResponseDto })
  async getById(@Param('id') id: string): Promise<UserResponseDto> {
    return this.usersService.findById(id);
  }

  @Delete(':id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('admin')
  async delete(@Param('id') id: string): Promise<void> {
    return this.usersService.delete(id);
  }

  @Post(':id/wishlist/:productId')
  @UseGuards(JwtGuard)
  async addToWishlist(
    @Param('id') id: string,
    @Param('productId') productId: string,
  ): Promise<UserResponseDto> {
    return this.usersService.addToWishlist(id, productId);
  }

  @Delete(':id/wishlist/:productId')
  @UseGuards(JwtGuard)
  async removeFromWishlist(
    @Param('id') id: string,
    @Param('productId') productId: string,
  ): Promise<UserResponseDto> {
    return this.usersService.removeFromWishlist(id, productId);
  }
}
