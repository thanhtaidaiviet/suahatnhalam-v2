import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text', default: '' })
  subtitle!: string;

  @Index({ unique: true })
  @Column({ type: 'text' })
  slug!: string;

  @Column({ type: 'text', default: '' })
  description!: string;

  @Index()
  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  price!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  originalPrice?: number | null;

  @Column({ type: 'numeric', precision: 6, scale: 2, nullable: true })
  discount?: number | null;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  images!: Array<{ url: string; alt?: string }>;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  categoryId!: string | null;

  @Index({ unique: true })
  @Column({ type: 'text', nullable: true })
  sku!: string | null;

  @Column({ type: 'int', default: 0 })
  stock!: number;

  @Column({ type: 'numeric', precision: 3, scale: 2, default: 0 })
  rating!: number;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  reviews!: Array<any>;

  @Column({ type: 'text', array: true, default: () => 'ARRAY[]::text[]' })
  tags!: string[];

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  attributes!: Record<string, any>;

  @Index()
  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
