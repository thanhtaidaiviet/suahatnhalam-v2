export class UserResponseDto {
  _id!: string;
  email!: string;
  firstName!: string;
  lastName!: string;
  phone?: string;
  role!: string;
  status!: string;
  avatar?: string;
  addresses!: any[];
  wishlist!: string[];
  lastLogin?: Date;
  createdAt!: Date;
  updatedAt!: Date;
}
