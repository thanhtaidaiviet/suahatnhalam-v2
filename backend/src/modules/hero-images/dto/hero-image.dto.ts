import { IsString, IsOptional, IsBoolean, IsObject } from 'class-validator';

export class CreateHeroImageDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  titleColor?: string;

  @IsString()
  imageUrl!: string;

  @IsOptional()
  @IsString()
  mobileImageUrl?: string | null;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionColor?: string;

  @IsOptional()
  @IsObject()
  settings?: Record<string, string>;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateHeroImageDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  titleColor?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  mobileImageUrl?: string | null;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionColor?: string;

  @IsOptional()
  @IsObject()
  settings?: Record<string, string>;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
