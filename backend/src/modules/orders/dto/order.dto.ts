import { IsArray, IsObject, IsOptional, IsString, Allow } from 'class-validator';

export class CreateOrderDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsArray()
  items?: Array<any>;

  @IsObject()
  shippingAddress!: any;

  @IsOptional()
  @IsObject()
  billingAddress?: any;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @Allow()
  paymentMethod?: string;
}

export class UpdateOrderStatusDto {
  @IsString()
  status!: string;

  @IsOptional()
  @IsString()
  trackingNumber?: string;
}
