import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAdminDto {
  @ApiProperty({ example: 'admin@suahatnhalam.com' })
  @IsEmail({}, { message: 'Invalid email format' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password!: string;

  @ApiProperty({ example: 'Super Admin' })
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  name!: string;

  @ApiProperty({ example: 'admin', enum: ['admin', 'superadmin', 'edit'], required: false })
  @IsOptional()
  @IsIn(['admin', 'superadmin', 'edit'], { message: 'Role must be admin, superadmin, or edit' })
  role?: string;
}

export class LoginAdminDto {
  @ApiProperty({ example: 'admin@suahatnhalam.com' })
  @IsEmail({}, { message: 'Invalid email format' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty({ message: 'Current password is required' })
  currentPassword!: string;

  @ApiProperty({ example: 'newpassword123' })
  @IsString()
  @IsNotEmpty({ message: 'New password is required' })
  @MinLength(6, { message: 'New password must be at least 6 characters long' })
  newPassword!: string;
}

export class UpdateRoleDto {
  @ApiProperty({ example: 'edit', enum: ['admin', 'superadmin', 'edit'] })
  @IsNotEmpty({ message: 'Role is required' })
  @IsIn(['admin', 'superadmin', 'edit'], { message: 'Role must be admin, superadmin, or edit' })
  role!: string;
}
