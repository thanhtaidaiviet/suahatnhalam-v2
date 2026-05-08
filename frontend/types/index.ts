export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  avatar?: string;
  addresses: Address[];
  wishlist: string[];
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault?: boolean;
}

export interface Product {
  _id: string;
  id?: string;
  name: string;
  subtitle?: string;
  slug?: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  images: Array<{ url: string; alt: string }>;
  // Backward-compatible with older payloads/components
  image?: string;
  categoryId: string;
  sku: string;
  stock: number;
  rating?: number;
  tags?: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  _id: string;
  id?: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  order?: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
  priceAtTime: number;
}

export interface GuestCartSummary {
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    priceAtTime: number;
    subtotal: number;
    image?: string;
  }>;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

export interface Order {
  _id?: string;
  id?: string;
  orderNumber: string;
  userId?: string | null;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod?: 'cod' | 'bank_transfer' | string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    pricePerUnit: number;
    subtotal: number;
  }>;
  shippingAddress: Address & { fullName?: string; phone?: string; email?: string };
  billingAddress: (Address & { fullName?: string; phone?: string; email?: string }) | null;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  paymentStatus: 'pending' | 'completed' | 'failed';
  trackingNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}
