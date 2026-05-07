import { Injectable, UnauthorizedException, ConflictException, OnModuleInit, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Admin, AdminRole } from './entities/admin.entity';
import { CreateAdminDto, LoginAdminDto, ChangePasswordDto } from './dto/admin.dto';

@Injectable()
export class AdminService implements OnModuleInit {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(Admin) private readonly adminRepo: Repository<Admin>,
    private jwtService: JwtService,
  ) {}

  async onModuleInit() {
    const defaultEmail = 'admin@suahatnhalam.com';
    const existingAdmin = await this.adminRepo.findOne({ where: { email: defaultEmail } });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const newAdmin = this.adminRepo.create({
        email: defaultEmail,
        password: hashedPassword,
        name: 'Super Admin',
        role: 'superadmin',
      });
      await this.adminRepo.save(newAdmin);
      this.logger.log(`Created default admin account: ${defaultEmail} / admin123`);
    }
  }

  async create(createAdminDto: CreateAdminDto): Promise<Admin> {
    const existingAdmin = await this.adminRepo.findOne({ where: { email: createAdminDto.email } });
    if (existingAdmin) {
      throw new ConflictException('Admin email already exists');
    }

    const hashedPassword = await bcrypt.hash(createAdminDto.password, 10);
    const newAdmin = this.adminRepo.create({
      email: createAdminDto.email,
      password: hashedPassword,
      name: createAdminDto.name,
      role: (createAdminDto.role as any) ?? 'edit',
    });
    return this.adminRepo.save(newAdmin);
  }

  async login(loginDto: LoginAdminDto) {
    const admin = await this.adminRepo
      .createQueryBuilder('admin')
      .addSelect('admin.password')
      .where('admin.email = :email', { email: loginDto.email })
      .getOne();
    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, admin.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: admin.id,
      email: admin.email,
      role: admin.role, // 'edit' | 'superadmin'
    };

    return {
      token: this.jwtService.sign(payload),
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    };
  }

  async findByEmail(email: string): Promise<Admin | null> {
    return this.adminRepo.findOne({ where: { email } });
  }

  async countAdmins(): Promise<number> {
    return this.adminRepo.count();
  }

  async findById(id: string): Promise<Admin | null> {
    return this.adminRepo.findOne({ where: { id } });
  }

  async findAll(): Promise<Admin[]> {
    return this.adminRepo.find();
  }

  async updateRole(id: string, role: string) {
    const admin = await this.adminRepo.findOne({ where: { id } });
    if (!admin) {
      throw new UnauthorizedException('Không tìm thấy tài khoản để cập nhật');
    }

    // Không cho phép đổi quyền của superadmin
    if (admin.role === 'superadmin') {
      throw new UnauthorizedException('Không thể thay đổi quyền của Super Admin');
    }

    admin.role = role as AdminRole;
    await this.adminRepo.save(admin);
    return { message: 'Cập nhật role thành công', admin: { id: admin.id, role: admin.role } };
  }

  async changePassword(adminId: string, changePasswordDto: ChangePasswordDto) {
    const admin = await this.adminRepo
      .createQueryBuilder('admin')
      .addSelect('admin.password')
      .where('admin.id = :id', { id: adminId })
      .getOne();
    if (!admin) {
      throw new UnauthorizedException('Admin not found');
    }

    const isPasswordValid = await bcrypt.compare(changePasswordDto.currentPassword, admin.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    admin.password = await bcrypt.hash(changePasswordDto.newPassword, 10);
    await this.adminRepo.save(admin);

    return { message: 'Password changed successfully' };
  }
}

