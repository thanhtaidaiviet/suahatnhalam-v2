import { IsString, IsNumber, IsOptional, IsArray, Min, IsBoolean, IsUUID, ValidateNested } from 'class-validator';
import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ProductImageDto {
  @IsString()
  url!: string;

  @IsOptional()
  @IsString()
  alt?: string;
}

export class CreateProductDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsString()
  description!: string;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  originalPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  images!: ProductImageDto[];

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsString()
  sku!: string;

  @IsNumber()
  @Min(0)
  stock!: number;

  @IsOptional()
  @IsArray()
  tags?: string[];

  @IsOptional()
  attributes?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class FilterProductsDto {
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsNumber()
  minPrice?: number;

  @IsOptional()
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @IsString()
  sortBy?: 'newest' | 'price_low' | 'price_high' | 'rating';

  @IsOptional()
  @IsNumber()
  skip?: number;

  @IsOptional()
  @IsNumber()
  limit?: number;
}

export class ProductResponseDto {
  _id!: string;
  name!: string;
  subtitle?: string;
  description!: string;
  price!: number;
  originalPrice?: number;
  discount?: number;
  images!: ProductImageDto[];
  categoryId!: string;
  sku!: string;
  stock!: number;
  rating?: number;
  tags?: string[];
  isActive!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}
