import { IsNumber, IsUUID, Min } from 'class-validator';

export class AddToCartDto {
  @IsUUID()
  productId!: string;

  @IsNumber()
  @Min(1)
  quantity!: number;
}

export class UpdateCartItemDto {
  @IsNumber()
  @Min(1)
  quantity!: number;
}
