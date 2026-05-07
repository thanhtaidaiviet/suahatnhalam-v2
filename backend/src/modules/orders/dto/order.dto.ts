import { IsArray, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateOrderDto {
  @IsArray()
  items!: Array<any>;

  @IsObject()
  shippingAddress!: any;

  @IsOptional()
  @IsObject()
  billingAddress?: any;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateOrderStatusDto {
  @IsString()
  status!: string;

  @IsOptional()
  @IsString()
  trackingNumber?: string;
}
