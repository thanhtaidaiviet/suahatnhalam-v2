import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed';
export type PaymentMethod = 'card' | 'paypal' | 'bank_transfer' | 'cod';

@Entity({ name: 'orders' })
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'text' })
  orderNumber!: string;

  @Index()
  @Column({ type: 'text', nullable: true })
  userId?: string | null;

  @Index()
  @Column({ type: 'text', default: 'pending' })
  status!: OrderStatus;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  items!: Array<any>;

  @Column({ type: 'jsonb' })
  shippingAddress!: any;

  @Column({ type: 'jsonb', nullable: true })
  billingAddress?: any;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  subtotal!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  tax!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  shipping!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  total!: number;

  @Column({ type: 'uuid', nullable: true })
  paymentId?: string | null;

  @Index()
  @Column({ type: 'text', default: 'pending' })
  paymentStatus!: PaymentStatus;

  @Column({ type: 'text', nullable: true })
  paymentMethod?: PaymentMethod | null;

  @Column({ type: 'text', nullable: true })
  trackingNumber?: string | null;

  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
