import { Controller, Post, Body, Get, Patch, Param, UseGuards, Req, Headers, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CreateAdminDto, LoginAdminDto, ChangePasswordDto, UpdateRoleDto } from './dto/admin.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { JwtService } from '@nestjs/jwt';

@ApiTags('Admin')
@Controller(['admin', 'api/admin'])
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly jwtService: JwtService
  ) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a new admin account' })
  @ApiResponse({ status: 201, description: 'Admin created successfully' })
  async create(@Body() createAdminDto: CreateAdminDto, @Headers('authorization') authHeader: string) {
    const adminCount = await this.adminService.countAdmins();
    
    // Phân role: Nếu đã có tài khoản Admin thì chỉ admin mới được tạo account tiếp theo
    if (adminCount > 0) {
      if (!authHeader) {
        throw new UnauthorizedException('Yêu cầu đăng nhập để tạo tài khoản mới');
      }
      
      try {
        const token = authHeader.split(' ')[1];
        const payload = this.jwtService.verify(token);
        
        // Kiểm tra token hợp lệ
        if (!payload || !payload.sub) {
          throw new UnauthorizedException('Token không hợp lệ');
        }

        // Quyền edit không được tạo tài khoản
        if (payload.role === 'edit') {
          throw new UnauthorizedException('Tài khoản có quyền Edit không được phép tạo người dùng mới');
        }
      } catch (err: any) {
        if (err instanceof UnauthorizedException) throw err;
        throw new UnauthorizedException('Lỗi xác thực quyền tạo tài khoản. Vui lòng đăng nhập lại.');
      }
    }

    const admin = await this.adminService.create(createAdminDto);
    // Return sanitized data
    return {
      message: 'Admin account created',
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      }
    };
  }

  @Get('list')
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: 'Get list of all admin accounts' })
  @ApiResponse({ status: 200, description: 'Return array of admin accounts' })
  async findAll() {
    return this.adminService.findAll();
  }

  @Patch(':id/role')
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: 'Update admin role' })
  @ApiResponse({ status: 200, description: 'Role updated successfully' })
  async updateRole(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto, @Req() req: any) {
    if (req.user.role === 'edit') {
      throw new UnauthorizedException('Tài khoản Edit không có quyền thay đổi role');
    }
    return this.adminService.updateRole(id, updateRoleDto.role);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login as admin' })
  @ApiResponse({ status: 200, description: 'Return JWT Token' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginAdminDto) {
    return this.adminService.login(loginDto);
  }

  @Get('profile')
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: 'Get current logged in admin profile' })
  async getProfile(@Req() req: any) {
    const userId = req?.user?.id ?? req?.user?._id;
    return this.adminService.findById(userId);
  }

  @Post('change-password')
  @ApiBearerAuth()
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: 'Change admin password' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  async changePassword(@Req() req: any, @Body() changePasswordDto: ChangePasswordDto) {
    const userId = req?.user?.id ?? req?.user?._id;
    return this.adminService.changePassword(userId, changePasswordDto);
  }
}
